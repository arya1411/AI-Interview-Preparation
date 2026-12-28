const onRender = process.env.RENDER === 'true';
const clientOrigin = new URL(process.env.CLIENT_URL || (onRender
    ? 'https://ai-interview-preparation-pied.vercel.app'
    : 'http://localhost:5173')).origin;

const authBaseURL = process.env.BETTER_AUTH_URL || (onRender
    ? clientOrigin
    : `http://localhost:${process.env.PORT || 8000}`);

module.exports = { clientOrigin, authBaseURL };
