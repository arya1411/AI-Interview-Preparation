const { UniqueConstraintError } = require('sequelize');
const User = require('../models/User');

const protect = async (req, res, next) => {
    try {
        const [{ auth }, { fromNodeHeaders }] = await Promise.all([
            import('../config/auth.mjs'),
            import('better-auth/node'),
        ]);
        const { response: session, headers } = await auth.api.getSession({
            headers: fromNodeHeaders(req.headers),
            returnHeaders: true,
        });
        for (const cookie of headers.getSetCookie()) {
            res.append('Set-Cookie', cookie);
        }
        if (!session) {
            return res.status(401).json({ message: 'Sign in to continue' });
        }

        const { id, name, email } = session.user;
        const where = { authUserId: id };
        try {
            const [user] = await User.findOrCreate({
                where,
                defaults: { name: name.slice(0, 255), email },
            });
            req.user = user;
        } catch (error) {
            if (!(error instanceof UniqueConstraintError)) throw error;

            // A concurrent insert can hit the email constraint before Sequelize checks authUserId.
            const user = await User.findOne({ where });
            if (!user) throw error;
            req.user = user;
        }
        req.authUser = session.user;
        next();
    } catch (error) {
        console.error('Session lookup failed:', error.name);
        res.status(500).json({ message: 'Could not verify your session' });
    }
};

module.exports = { protect };
