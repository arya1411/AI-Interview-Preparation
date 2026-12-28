const deployed = process.env.RENDER === 'true' || process.env.NODE_ENV === 'production';
const productionOrigin = 'https://ai-interview-preparation-pied.vercel.app';

function configuredURL(value, fallback) {
    if (!value) return fallback;
    if (deployed) {
        const { hostname } = new URL(value);
        if (/(^|\.)localhost\.?$|^127\.|^\[::1\]$/.test(hostname)) return fallback;
    }
    return value;
}

const clientOrigin = new URL(configuredURL(process.env.CLIENT_URL,
    deployed ? productionOrigin : 'http://localhost:5173')).origin;
const trustedOrigins = [...new Set(deployed ? [productionOrigin, clientOrigin] : [clientOrigin])];
const authBaseURL = configuredURL(process.env.BETTER_AUTH_URL,
    deployed ? clientOrigin : `http://localhost:${process.env.PORT || 8000}`);

module.exports = { trustedOrigins, authBaseURL };
