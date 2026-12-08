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

        for (const user of rows) {
            const authId = randomUUID();
            await connection.query(`
                INSERT INTO auth_users (id, name, email, "emailVerified", image, "createdAt", "updatedAt")
                VALUES ($1, $2, $3, false, $4, $5, $6)
            `, [authId, user.name, user.email.trim().toLowerCase(), user.profileImageUrl, user.createdAt, user.updatedAt]);

            if (user.password) {
                await connection.query(`
                    INSERT INTO auth_accounts (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
                    VALUES ($1, $2, 'credential', $2, $3, $4, $5)
                `, [randomUUID(), authId, user.password, user.createdAt, user.updatedAt]);
            }

            await connection.query('UPDATE "Users" SET "authUserId" = $1 WHERE id = $2', [authId, user.id]);
        }

        await connection.query('COMMIT');
    } catch (error) {
        await connection.query('ROLLBACK');
        throw error;
    } finally {
        connection.release();
    }
}
