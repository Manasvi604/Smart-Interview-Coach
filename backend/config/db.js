// ═══════════════════════════════════════════════════════════════════
//  config/db.js — MongoDB connection via Mongoose
//
//  Responsibilities:
//    • Establish a single connection to MongoDB on startup
//    • Apply production-safe connection options
//    • Log connection lifecycle events with clear formatting
//    • Export a callable connectDB() for use in server.js
//    • Gracefully close the connection on SIGINT / SIGTERM
// ═══════════════════════════════════════════════════════════════════

const mongoose = require('mongoose');

// ── Terminal colour helpers ───────────────────────────────────────
const C = {
  reset:  '\x1b[0m',
  bold:   '\x1b[1m',
  dim:    '\x1b[2m',
  green:  '\x1b[32m',
  yellow: '\x1b[33m',
  red:    '\x1b[31m',
  cyan:   '\x1b[36m',
};
const tag = (color, label) =>
  `${color}${C.bold}[${label}]${C.reset}`;

// ── Mongoose settings ─────────────────────────────────────────────
mongoose.set('strictQuery', false);   // suppress Mongoose 7 deprecation warning

// ── Connection options ────────────────────────────────────────────
const MONGOOSE_OPTIONS = {
  serverSelectionTimeoutMS: 10_000,  // fail fast if Mongo is unreachable
  socketTimeoutMS:          45_000,  // close idle sockets after 45s
  maxPoolSize:              10,      // max simultaneous connections in pool
  minPoolSize:              2,       // keep at least 2 connections warm
  heartbeatFrequencyMS:     10_000, // ping server every 10s
  retryWrites:              true,
  w:                        'majority',
};

// ── Register event listeners once before connecting ───────────────
const registerEvents = () => {
  const conn = mongoose.connection;

  conn.on('connected', () => {
    const { host, port, name } = conn;
    console.log(
      `\n${tag(C.green, 'MongoDB')} ${C.green}Connected${C.reset} ` +
      `${C.dim}→${C.reset} ${C.cyan}${host}:${port}/${name}${C.reset}\n`
    );
  });

  conn.on('disconnected', () =>
    console.warn(
      `${tag(C.yellow, 'MongoDB')} ${C.yellow}Disconnected${C.reset} — attempting reconnect…`
    )
  );

  conn.on('reconnected', () =>
    console.log(`${tag(C.green, 'MongoDB')} ${C.green}Reconnected${C.reset} successfully.`)
  );

  conn.on('error', (err) =>
    console.error(
      `${tag(C.red, 'MongoDB')} ${C.red}Error:${C.reset}`, err.message
    )
  );

  // ── Graceful shutdown ─────────────────────────────────────────
  ['SIGINT', 'SIGTERM'].forEach(signal => {
    process.on(signal, async () => {
      console.log(`\n${tag(C.yellow, 'MongoDB')} Closing on ${signal}…`);
      await conn.close();
      console.log(`${tag(C.yellow, 'MongoDB')} Connection closed.\n`);
      process.exit(0);
    });
  });
};

// ── Main connectDB export ─────────────────────────────────────────
const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.error(
      `${tag(C.red, 'MongoDB')} MONGO_URI is not set. ` +
      `Check your .env file.`
    );
    process.exit(1);
  }

  registerEvents();

  try {
    console.log(`${tag(C.cyan, 'MongoDB')} Connecting…`);
    await mongoose.connect(uri, MONGOOSE_OPTIONS);
    // 'connected' event handles success logging
  } catch (err) {
    console.error(
      `${tag(C.red, 'MongoDB')} Initial connection failed:`, err.message
    );
    process.exit(1);
  }
};

module.exports = connectDB;