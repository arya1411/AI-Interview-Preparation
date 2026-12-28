require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const axios = require("axios");
const cron = require("node-cron");
const { connectDB } = require("./config/database");
const authRoutes = require("./routes/authRoutes");
const { protect } = require("./middlewares/authMiddleware");
const sessionRoute = require('./routes/sessionRoutes');
const questionRoutes = require('./routes/questionRoutes');
const testRoutes = require('./routes/testRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const { generateInterviewQuestions, generateConceptExplanation, generateMCQQuestions, generateCoreSubjects } = require("./controllers/aiControllers");
const {
    apiLimiter,
    aiBurstLimiter,
    aiDailyLimiter,
} = require("./middlewares/rateLimiters");



const app = express();

if (process.env.TRUST_PROXY_HOPS) {
    app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS));
}


const allowedOrigins = [
    // Production frontend — read from env
    new URL(process.env.CLIENT_URL || 'http://localhost:5173').origin,
];

const corsOptions = {
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
            return;
        }
        callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
    exposedHeaders: ['Retry-After', 'X-Retry-After'],
};

app.use(cors(corsOptions));

app.use("/api", apiLimiter);
app.use("/api/auth", authRoutes);
app.all('/api/auth/*splat', async (req, res) => {
    const { authHandler } = await import('./middlewares/authHandler.mjs');
    req.headers['x-prepai-client-ip'] = req.ip;
    req.headers['x-forwarded-proto'] = req.protocol;
    return authHandler(req, res);
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/sessions' , sessionRoute);
app.use('/api/questions' , questionRoutes);
app.use('/api/test', testRoutes);
app.use('/api/analytics', analyticsRoutes);
app.get("/ping", (req, res) => {
    res.status(200).send("Server is alive");
});

app.get("/ready", async (req, res) => {
    res.set("Cache-Control", "no-store");
    try {
        const { authPool } = await import('./config/auth.mjs');
        await authPool.query({
            text: 'SELECT 1 FROM "Users", auth_sessions LIMIT 0',
            query_timeout: 3000,
        });
        res.status(200).json({ status: "ready" });
    } catch {
        res.status(503).json({ status: "unavailable" });
    }
});

app.post("/api/ai/generate-questions" , protect , aiBurstLimiter, aiDailyLimiter, generateInterviewQuestions);
app.post("/api/ai/generate-explanation" , protect , aiBurstLimiter, aiDailyLimiter, generateConceptExplanation);
app.post("/api/ai/generate-mcq" , protect , aiBurstLimiter, aiDailyLimiter, generateMCQQuestions);
app.post("/api/ai/generate-core-subjects" , protect , aiBurstLimiter, aiDailyLimiter, generateCoreSubjects);

app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
    setHeaders: (res) => {
        res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
        res.setHeader('X-Content-Type-Options', 'nosniff');
    },
}));

const PORT = process.env.PORT || 8000;

const startServer = async () => {
    try {
        if (process.env.MANAGE_DB_SCHEMA === 'false') {
            await import('./config/auth.mjs');
            await connectDB({ schema: 'managed' });
        } else {
            const { prepareAuth } = await import('./config/prepareAuth.mjs');
            await connectDB();
            await prepareAuth();
        }
        cron.schedule('0 * * * *', async () => {
            try {
                const { authPool } = await import('./config/auth.mjs');
                await authPool.query('DELETE FROM auth_login_cooldowns WHERE expires_at <= now()');
            } catch (error) {
                console.error('Could not clean up expired login cooldowns:', error.name);
            }
        });
        app.listen(PORT , () => {
            console.log(`Server Running on Port ${PORT}`);

            const SERVER_URL = process.env.SERVER_URL; 
            if (SERVER_URL) {
                cron.schedule("*/14 * * * *", async () => {
                    try {
                        console.log("Pinging server to keep it awake...");
                        await axios.get(`${SERVER_URL}/ping`);
                    } catch (error) {
                        console.error("Self-ping failed:", error.message);
                    }
                });
            } else {
                console.warn("SERVER_URL not defined. Self-ping skipped.");
            }
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
};

startServer();
