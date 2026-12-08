const rateLimit = require("express-rate-limit");

const formatRetryAfter = (req) => {
  const resetTime = req.rateLimit?.resetTime;
  if (!resetTime) return undefined;

  const retrySeconds = Math.max(1, Math.ceil((new Date(resetTime).getTime() - Date.now()) / 1000));
  return retrySeconds;
};

const createLimiter = ({ windowMs, max, message, keyGenerator }) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator,
    handler: (req, res) => {
      const retryAfter = formatRetryAfter(req);
      if (retryAfter) {
        res.set("Retry-After", String(retryAfter));
      }

      return res.status(429).json({
        success: false,
        message,
        retryAfter,
      });
    },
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

module.exports = {
  apiLimiter,
  aiBurstLimiter,
  aiDailyLimiter,
};
