// ═══════════════════════════════════════════════════════════════════
//  middleware/requestLogger.js — HTTP request logging
//
//  Development: uses morgan 'dev' format (coloured, concise)
//  Production : uses morgan 'combined' format (Apache-style, full)
//
//  Also injects a unique X-Request-Id header on every request
//  so logs and errors can be correlated by request.
// ═══════════════════════════════════════════════════════════════════

const morgan  = require('morgan');
const { v4: uuidv4 } = require('uuid');

// ── Attach a unique request ID before logging ─────────────────────
const requestId = (req, res, next) => {
  const id     = uuidv4();
  req.requestId = id;
  res.setHeader('X-Request-Id', id);
  next();
};

// ── Token: request ID (used in production format string) ──────────
morgan.token('req-id', (req) => req.requestId || '-');

// ── Token: user ID from JWT payload (added by authMiddleware) ─────
morgan.token('user-id', (req) => req.user?.id || 'guest');

// ── Choose format based on environment ───────────────────────────
const format = process.env.NODE_ENV === 'production'
  ? ':req-id :remote-addr - :user-id [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" - :response-time ms'
  : 'dev';

const httpLogger = morgan(format, {
  // Skip logging for health-check route to avoid noise
  skip: (req) => req.originalUrl === '/api/health',
});

module.exports = { httpLogger, requestId };