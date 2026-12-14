import { randomUUID } from 'node:crypto';
import { getMigrations } from 'better-auth/db/migration';
import { auth, authPool } from './auth.mjs';

export async function prepareAuth() {
    const connection = await authPool.connect();
    try {
        await connection.query('BEGIN');
        await connection.query('SELECT pg_advisory_xact_lock(19254, 1)');
        const { runMigrations } = await getMigrations(auth.options);
        await runMigrations();

        await connection.query(`CREATE TABLE IF NOT EXISTS auth_login_cooldowns (
            key text PRIMARY KEY,
            failures integer NOT NULL,
            expires_at timestamptz NOT NULL
        )`);
        await connection.query('DELETE FROM auth_login_cooldowns WHERE expires_at <= now()');

        const { rows } = await connection.query(`
            SELECT id, name, email, password, "profileImageUrl", "createdAt", "updatedAt"
            FROM "Users" WHERE "authUserId" IS NULL ORDER BY id FOR UPDATE
        `);

        const unresolvedUserIds = [];
        for (const user of rows) {
            const email = user.email.trim().toLowerCase();
            const { rows: inserted } = await connection.query(`
                INSERT INTO auth_users (id, name, email, "emailVerified", image, "createdAt", "updatedAt")
                VALUES ($1, $2, $3, false, $4, $5, $6)
                ON CONFLICT (email) DO NOTHING
                RETURNING id
            `, [randomUUID(), user.name, email, user.profileImageUrl, user.createdAt, user.updatedAt]);

            let authUser = inserted[0];
            if (!authUser) {
                // A matching password hash confirms that this identity already has the legacy credential.
                const { rows: existing } = await connection.query(`
                    SELECT auth_user.id
                    FROM auth_users AS auth_user
                    JOIN auth_accounts AS credential
                        ON credential."userId" = auth_user.id
                        AND credential."accountId" = auth_user.id
                        AND credential."providerId" = 'credential'
                    WHERE auth_user.email = $1 AND credential.password = $2
                        AND NOT EXISTS (
                            SELECT 1 FROM "Users" WHERE "authUserId" = auth_user.id
                        )
                    FOR UPDATE OF auth_user, credential
                `, [email, user.password]);
                authUser = existing[0];
                if (!authUser) {
                    unresolvedUserIds.push(user.id);
                    continue;
                }
            }

            if (inserted.length && user.password) {
                await connection.query(`
                    INSERT INTO auth_accounts (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
                    VALUES ($1, $2, 'credential', $2, $3, $4, $5)
                `, [randomUUID(), authUser.id, user.password, user.createdAt, user.updatedAt]);
            }

            await connection.query('UPDATE "Users" SET "authUserId" = $1 WHERE id = $2', [authUser.id, user.id]);
        }

        await connection.query('COMMIT');
        if (unresolvedUserIds.length) {
            console.warn('Auth migration requires manual review for legacy user IDs', unresolvedUserIds);
        }
    } catch (error) {
        await connection.query('ROLLBACK');
        throw error;
    } finally {
        connection.release();
    }
}
