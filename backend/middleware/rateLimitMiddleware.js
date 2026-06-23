// ═══════════════════════════════════════════════════════════════════
//  middleware/rateLimiter.js — Request rate limiting
//
//  Three limiters with different budgets:
//    • globalLimiter    — applies to all routes (generous, DDoS guard)
//    • authLimiter      — strict limit on /api/auth/* (brute-force guard)
//    • aiLimiter        — per-user limit on AI endpoints (cost control)
// ═══════════════════════════════════════════════════════════════════

const rateLimit = require('express-rate-limit');

// ── Helper: build a rate limiter with shared defaults ─────────────
const makeLimiter = ({ windowMs, max, message }) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,   // include RateLimit-* headers in response
    legacyHeaders:   false,   // suppress X-RateLimit-* headers

    // Identify by IP; in prod behind a proxy, trust the first X-Forwarded-For
    keyGenerator: (req) => req.ip,

    handler: (req, res) => {
      res.status(429).json({
        success: false,
        status:  'fail',
        message,
        retryAfter: Math.ceil(windowMs / 1000 / 60) + ' minutes',
      });
    },
  });

// ── 1. Global limiter — all routes ────────────────────────────────
const globalLimiter = makeLimiter({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000, // 15 min
  max:      parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 200,
  message:  'Too many requests from this IP. Please wait a moment and try again.',
});

// ── 2. Auth limiter — /api/auth/* ─────────────────────────────────
const authLimiter = makeLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max:      20,              // 20 login/register attempts per 15 min per IP
  message:  'Too many authentication attempts. Please wait 15 minutes before trying again.',
});

// ── 3. AI limiter — /api/interview/*, /api/resume/analyze ─────────
const aiLimiter = makeLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max:      30,              // 30 AI calls per hour per IP
  message:  'AI request limit reached. Please wait before starting a new interview session.',
});

module.exports = { globalLimiter, authLimiter, aiLimiter };