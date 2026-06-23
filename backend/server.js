// ── Step 1: Environment variables (must be first) ─────────────────
require('dotenv').config();

// ── Core Node modules ─────────────────────────────────────────────
const http = require('http');
const path = require('path');

// ── Third-party modules ───────────────────────────────────────────
const express     = require('express');
const helmet      = require('helmet');
const compression = require('compression');
const hpp         = require('hpp');

// ── Internal modules ──────────────────────────────────────────────
const connectDB               = require('./config/db');
const { corsMiddleware }      = require('./middleware/Corsoptions');
const { httpLogger, requestId } = require('./middleware/requestLogger');
const { globalLimiter }       = require('./middleware/rateLimitMiddleware');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');
const apiRoutes               = require('./routes/index');
const logger                  = require('./utils/logger');

// ── Environment defaults ──────────────────────────────────────────
const NODE_ENV = process.env.NODE_ENV || 'development';
const PORT     = parseInt(process.env.PORT, 10) || 5000;
const isDev    = NODE_ENV === 'development';

// ═════════════════════════════════════════════════════════════════
//  BUILD EXPRESS APP
//  Pure function — returns a configured app without side effects.
//  Separating from server startup makes the app testable.
// ═════════════════════════════════════════════════════════════════
const buildApp = () => {
  const app = express();

  // ── Trust proxy (needed when behind nginx / load balancer) ──────
  if (!isDev) app.set('trust proxy', 1);

  // ────────────────────────────────────────────────────────────────
  //  PHASE 1 — Security headers
  // ────────────────────────────────────────────────────────────────
  app.use(
    helmet({
      // Allow cross-origin resources (fonts, CDN assets) for the SPA
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: isDev ? false : {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc:  ["'self'"],
          styleSrc:   ["'self'", "'unsafe-inline'"],
          imgSrc:     ["'self'", 'data:', 'blob:'],
          connectSrc: ["'self'"],
          fontSrc:    ["'self'", 'https://fonts.gstatic.com'],
          objectSrc:  ["'none'"],
          upgradeInsecureRequests: [],
        },
      },
    })
  );

  // ────────────────────────────────────────────────────────────────
  //  PHASE 2 — CORS
  //  Must come before any route handling so pre-flight OPTIONS
  //  requests are answered correctly.
  // ────────────────────────────────────────────────────────────────
  app.use(corsMiddleware);
  // Explicitly handle OPTIONS pre-flight for all routes
  app.options('*', corsMiddleware);

  // ────────────────────────────────────────────────────────────────
  //  PHASE 3 — Request tracing and HTTP logging
  // ────────────────────────────────────────────────────────────────
  app.use(requestId);   // inject X-Request-Id header
  app.use(httpLogger);  // morgan HTTP log line

  // ────────────────────────────────────────────────────────────────
  //  PHASE 4 — Body parsing and compression
  // ────────────────────────────────────────────────────────────────
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(compression());   // gzip responses

  // ────────────────────────────────────────────────────────────────
  //  PHASE 5 — HTTP parameter pollution guard
  //  Prevents ?role=user&role=admin attacks by keeping only the
  //  last value for duplicate query params.
  // ────────────────────────────────────────────────────────────────
  app.use(hpp());

  // ────────────────────────────────────────────────────────────────
  //  PHASE 6 — Global rate limiter
  //  Applied before routes; tighter limiters are applied per-feature
  //  inside the route files (auth, AI endpoints).
  // ────────────────────────────────────────────────────────────────
  app.use('/api', globalLimiter);

  // ────────────────────────────────────────────────────────────────
  //  PHASE 7 — Static file serving
  //  Serves uploaded resumes. In production, consider a CDN or
  //  pre-signed S3 URLs instead.
  // ────────────────────────────────────────────────────────────────
  const uploadsPath = path.join(__dirname, process.env.UPLOAD_DIR || 'uploads');
  app.use(
    '/uploads',
    // Only serve files to authenticated users in production
    isDev
      ? express.static(uploadsPath)
      : [
          require('./middleware/authMiddleware').protect,
          express.static(uploadsPath),
        ]
  );

  // ────────────────────────────────────────────────────────────────
  //  PHASE 8 — API routes (all feature routes mount here)
  // ────────────────────────────────────────────────────────────────
  app.use('/api', apiRoutes);

  // ────────────────────────────────────────────────────────────────
  //  PHASE 9 — 404 handler (must come after all routes)
  // ────────────────────────────────────────────────────────────────
  app.use(notFound);

  // ────────────────────────────────────────────────────────────────
  //  PHASE 10 — Global error handler (must be last middleware)
  //  4-argument signature tells Express this is an error handler.
  // ────────────────────────────────────────────────────────────────
  app.use(errorHandler);

  return app;
};

// ═════════════════════════════════════════════════════════════════
//  STARTUP FUNCTION
// ═════════════════════════════════════════════════════════════════
const startServer = async () => {
  // ── Connect to MongoDB first ─────────────────────────────────
  await connectDB();

  // ── Build the Express app ────────────────────────────────────
  const app    = buildApp();
  const server = http.createServer(app);

  // ── Start listening ──────────────────────────────────────────
  server.listen(PORT, () => {
    const divider = '─'.repeat(52);
    console.log(`
\x1b[1m\x1b[35m${divider}\x1b[0m
\x1b[1m  Smart Interview Coach API\x1b[0m
${divider}
  \x1b[2mEnvironment :\x1b[0m  \x1b[33m${NODE_ENV}\x1b[0m
  \x1b[2mPort        :\x1b[0m  \x1b[36m${PORT}\x1b[0m
  \x1b[2mBase URL    :\x1b[0m  \x1b[36mhttp://localhost:${PORT}/api\x1b[0m
  \x1b[2mHealth check:\x1b[0m  \x1b[36mhttp://localhost:${PORT}/api/health\x1b[0m
\x1b[1m\x1b[35m${divider}\x1b[0m
`);
  });

  // ── Graceful shutdown on HTTP server ─────────────────────────
  const shutdown = (signal) => {
    logger.warn(`${signal} received — shutting down gracefully…`);
    server.close(() => {
      logger.info('HTTP server closed.');
      process.exit(0);
    });
    // Force exit after 10s if close stalls
    setTimeout(() => {
      logger.error('Forced exit after timeout.');
      process.exit(1);
    }, 10_000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT',  () => shutdown('SIGINT'));

  return server;
};

// ═════════════════════════════════════════════════════════════════
//  PROCESS-LEVEL SAFETY NETS
//  Catch programming errors that slipped past async try/catch.
// ═════════════════════════════════════════════════════════════════

// Uncaught synchronous exceptions
process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION — process will exit:', err.message);
  console.error(err.stack);
  process.exit(1);
});

// Unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('UNHANDLED REJECTION:', reason);
  console.error('Promise:', promise);
  // In Node 15+ this crashes the process by default. Mirror that in older versions.
  process.exit(1);
});

// ── Boot ──────────────────────────────────────────────────────────
startServer();