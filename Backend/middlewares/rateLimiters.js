const rateLimit = require("express-rate-limit");

const sendRateLimitResponse = (res, message, resetTime) => {
  const retryAfter = resetTime
    ? Math.max(1, Math.ceil((new Date(resetTime).getTime() - Date.now()) / 1000))
    : undefined;
  if (retryAfter) {
    res.set("Retry-After", String(retryAfter));
  }
  return res.status(429).json({ success: false, message, retryAfter });
};

const createLimiter = ({ windowMs, max, message, keyGenerator }) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator,
    handler: (req, res) => sendRateLimitResponse(res, message, req.rateLimit?.resetTime),
  });

const userOrIpKey = (req) => {
  const userId = req.user?.id?.toString();
  return userId ? `user:${userId}` : `ip:${req.ip}`;
};

const apiLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 600,
  message: "Too many API requests. Please try again in a few minutes.",
});

const aiBurstLimiter = createLimiter({
  windowMs: 60 * 1000,
  max: 8,
  message: "Too many AI requests in a short time. Please wait a moment and retry.",
  keyGenerator: userOrIpKey,
});

const aiDailyLimiter = createLimiter({
  windowMs: 24 * 60 * 60 * 1000,
  max: 120,
  message: "Daily AI quota reached. Please continue tomorrow.",
  keyGenerator: userOrIpKey,
});

const dailySessionLimit = 3;
const dailySessionLimitMessage = `You can create up to ${dailySessionLimit} sessions per 24 hours. Please try again when your limit resets.`;
const sessionCreationLimiter = createLimiter({
  windowMs: 24 * 60 * 60 * 1000,
  max: dailySessionLimit,
  message: dailySessionLimitMessage,
  keyGenerator: userOrIpKey,
});

const checkSessionCreationLimit = async (req, res, next) => {
  const usage = await sessionCreationLimiter.getKey(userOrIpKey(req));
  if (usage?.totalHits >= dailySessionLimit && usage.resetTime.getTime() > Date.now()) {
    res.set('Cache-Control', 'no-store');
    return sendRateLimitResponse(res, dailySessionLimitMessage, usage.resetTime);
  }
  return next();
};

module.exports = {
  apiLimiter,
  aiBurstLimiter,
  aiDailyLimiter,
  sessionCreationLimiter,
  checkSessionCreationLimit,
};
