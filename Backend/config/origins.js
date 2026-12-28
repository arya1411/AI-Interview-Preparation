const onRender = process.env.RENDER === 'true';
const productionOrigin = 'https://ai-interview-preparation-pied.vercel.app';
const clientOrigin = new URL(process.env.CLIENT_URL || (onRender
    ? productionOrigin
    : 'http://localhost:5173')).origin;
const trustedOrigins = [...new Set(onRender ? [productionOrigin, clientOrigin] : [clientOrigin])];

const authBaseURL = process.env.BETTER_AUTH_URL || (onRender
    ? clientOrigin
    : `http://localhost:${process.env.PORT || 8000}`);

module.exports = { trustedOrigins, authBaseURL };
