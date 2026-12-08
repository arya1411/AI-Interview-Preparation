import { createHmac } from 'node:crypto';
import { toNodeHandler } from 'better-auth/node';
import databaseConfig from '../config/database.js';
import { auth } from '../config/auth.mjs';

const { sequelize } = databaseConfig;
const observationSeconds = 15 * 60;
const cooldownSeconds = 60;

function cooldownResponse(seconds) {
    return Response.json({ code: 'LOGIN_COOLDOWN', message: 'Too many failed sign-in attempts', retryAfter: seconds }, {
        status: 429,
        headers: { 'Retry-After': String(seconds), 'Cache-Control': 'no-store' },
    });
}

async function handleAuth(request) {
    const pathname = new URL(request.url).pathname.replace(/\/+$/, '');
    if (request.method !== 'POST' || pathname !== '/api/auth/sign-in/email') {
        return auth.handler(request);
    }

    const contentType = request.headers.get('Content-Type')?.toLowerCase() || '';
    let email;
    try {
        const copy = request.clone();
        email = contentType.startsWith('application/json')
            ? (await copy.json())?.email
            : (await copy.formData()).getAll('email').at(-1);
    } catch {
        return auth.handler(request);
    }
    if (typeof email !== 'string' || email.length > 255 || !email.trim()) {
        return auth.handler(request);
    }

    const key = createHmac('sha256', auth.options.secret).update(email.trim().toLowerCase()).digest('hex');
    return sequelize.transaction(async (transaction) => {
        const options = { transaction, bind: [key] };
        // Serialize password verification and counter updates for this email across processes.
        await sequelize.query('SELECT pg_advisory_xact_lock(19254, hashtext($1))', options);
        const [[attempt]] = await sequelize.query(`
            SELECT failures, expires_at, ceil(extract(epoch FROM expires_at - clock_timestamp()))::int AS remaining
            FROM auth_login_cooldowns WHERE key = $1 AND expires_at > clock_timestamp()
        `, options);

        if (attempt?.failures >= 3) {
            return cooldownResponse(Math.max(1, attempt.remaining));
        }

        const response = await auth.handler(request);
        if (response.ok && attempt) {
            await sequelize.query('DELETE FROM auth_login_cooldowns WHERE key = $1', options);
        }

        if (response.status !== 401 || (await response.clone().json()).code !== 'INVALID_EMAIL_OR_PASSWORD') {
            return response;
        }

        const failures = (attempt?.failures || 0) + 1;
        const seconds = failures >= 3 ? cooldownSeconds : observationSeconds;
        const existingExpiry = failures < 3 ? attempt?.expires_at : null;
        await sequelize.query(`
            INSERT INTO auth_login_cooldowns (key, failures, expires_at)
            VALUES ($1, $2, coalesce($3::timestamptz, clock_timestamp() + make_interval(secs => $4)))
            ON CONFLICT (key) DO UPDATE SET failures = EXCLUDED.failures, expires_at = EXCLUDED.expires_at
        `, { transaction, bind: [key, failures, existingExpiry ?? null, seconds] });

        return failures >= 3 ? cooldownResponse(cooldownSeconds) : response;
    });
}

export const authHandler = toNodeHandler(handleAuth);
