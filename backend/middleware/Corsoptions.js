// ═══════════════════════════════════════════════════════════════════
//  middleware/corsOptions.js — CORS policy
//
//  In development: allows localhost:3000 (CRA / Vite default)
//  In production:  reads allowed origins from CLIENT_URL env var,
//                  supporting comma-separated lists for multi-domain.
// ═══════════════════════════════════════════════════════════════════

const cors = require('cors');

// ── Build the allowed-origins list from env ───────────────────────
const buildAllowedOrigins = () => {
  if (process.env.NODE_ENV !== 'production') {
    // Development: allow CRA (3000), Vite (5173), and common alt ports
    return [
      'http://localhost:3000',
      'http://localhost:5173',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:5173',
    ];
  }

  // Production: require CLIENT_URL to be set
  const raw = process.env.CLIENT_URL || '';
  if (!raw) {
    console.warn('[CORS] WARNING: CLIENT_URL is not set in production — all browser requests will be blocked.');
    return [];
  }

  return raw.split(',').map(o => o.trim()).filter(Boolean);
};

const ALLOWED_ORIGINS = buildAllowedOrigins();

// ── CORS configuration object ─────────────────────────────────────
const corsOptions = {
  origin: (incomingOrigin, callback) => {
    // Allow server-to-server / Postman / curl (no origin header)
    if (!incomingOrigin) return callback(null, true);

    if (ALLOWED_ORIGINS.includes(incomingOrigin)) {
      return callback(null, true);
    }

    console.warn(`[CORS] Blocked request from origin: ${incomingOrigin}`);
    return callback(
      new Error(`CORS policy: origin "${incomingOrigin}" is not allowed.`),
      false
    );
  },

  // Headers the browser is allowed to read
  exposedHeaders: ['X-Total-Count', 'X-Request-Id'],

  // Allow cookies / Authorization headers in cross-origin requests
  credentials: true,

  // Allowed HTTP methods
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],

  // Pre-flight cache duration (in seconds)
  maxAge: 600,

  // Allow these request headers
  allowedHeaders: [
    'Origin',
    'Content-Type',
    'Accept',
    'Authorization',
    'X-Requested-With',
    'X-Request-Id',
  ],
};

// Export both the options object and a ready-to-use cors() middleware
module.exports = {
  corsOptions,
  corsMiddleware: cors(corsOptions),
};