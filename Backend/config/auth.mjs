import { betterAuth } from 'better-auth';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { hashPassword, verifyPassword } from 'better-auth/crypto';
import bcrypt from 'bcrypt';
import nodemailer from 'nodemailer';
import pg from 'pg';
import databaseConfig from './database.js';

const { BETTER_AUTH_SECRET, BETTER_AUTH_URL, CLIENT_URL, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET,
    SMTP_URL, AUTH_EMAIL_FROM } = process.env;

if (!BETTER_AUTH_SECRET || BETTER_AUTH_SECRET.length < 32) {
    throw new Error('Set BETTER_AUTH_SECRET to a random value of at least 32 characters.');
}

const baseURL = BETTER_AUTH_URL || `http://localhost:${process.env.PORT || 8000}`;
const clientURL = CLIENT_URL || 'http://localhost:5173';
const mail = SMTP_URL && AUTH_EMAIL_FROM ? nodemailer.createTransport(SMTP_URL) : null;

export const authPool = new pg.Pool({
    ...databaseConfig.databaseConnection,
    connectionTimeoutMillis: 4000,
});

export const auth = betterAuth({
    database: authPool,
    baseURL,
    secret: BETTER_AUTH_SECRET,
    trustedOrigins: [new URL(clientURL).origin],
    telemetry: { enabled: false },
    user: { modelName: 'auth_users' },
    session: { modelName: 'auth_sessions' },
    account: {
        modelName: 'auth_accounts',
        encryptOAuthTokens: true,
        accountLinking: { disableImplicitLinking: true },
    },
    verification: { modelName: 'auth_verifications', storeIdentifier: 'hashed' },
    rateLimit: {
        enabled: true,
        storage: 'database',
        modelName: 'auth_rate_limits',
        customRules: { '/sign-in/email': { window: 10 * 60, max: 20 } },
    },
    emailAndPassword: {
        enabled: true,
        revokeSessionsOnPasswordReset: true,
        resetPasswordTokenExpiresIn: 15 * 60,
        password: {
            hash: hashPassword,
            verify: ({ hash, password }) => /^\$2[ab]\$/.test(hash)
                ? bcrypt.compare(password, hash)
                : verifyPassword({ hash, password }),
        },
        sendResetPassword: mail ? async ({ user, url }) => {
            await mail.sendMail({
                from: AUTH_EMAIL_FROM,
                to: user.email,
                subject: 'Reset your PrepAI password',
                text: `Use this link within 15 minutes to reset your PrepAI password:\n\n${url}`,
            });
        } : undefined,
    },
    advanced: {
        ipAddress: { ipAddressHeaders: ['x-prepai-client-ip'] },
        backgroundTasks: {
            handler: (task) => void task.catch(() => console.error('Could not deliver PrepAI authentication email.')),
        },
    },
    hooks: {
        before: createAuthMiddleware(async ({ path, body }) => {
            if (path === '/sign-up/email' && typeof body?.name === 'string' &&
                (body.name.trim().length < 2 || body.name.trim().length > 50)) {
                throw new APIError('BAD_REQUEST', { message: 'Name must be between 2 and 50 characters' });
            }
            const password = path === '/sign-up/email' ? body?.password :
                ['/reset-password', '/change-password', '/set-password'].includes(path) ? body?.newPassword : undefined;
            if (typeof password === 'string' && (!/[A-Z]/.test(password) || !/[a-z]/.test(password) ||
                !/\d/.test(password) || !/[^a-zA-Z0-9]/.test(password))) {
                throw new APIError('BAD_REQUEST', { message: 'Use uppercase and lowercase letters, a number, and a special character' });
            }
        }),
    },
    databaseHooks: {
        user: {
            create: {
                before: async ({ email }) => {
                    if (email.length > 255) throw new APIError('BAD_REQUEST', { message: 'Email is too long' });
                },
            },
        },
    },
    socialProviders: GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET ? {
        google: { clientId: GOOGLE_CLIENT_ID, clientSecret: GOOGLE_CLIENT_SECRET },
    } : {},
});
