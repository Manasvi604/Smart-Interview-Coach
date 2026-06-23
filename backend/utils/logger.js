// ═══════════════════════════════════════════════════════════════════
//  utils/logger.js — Minimal structured console logger
//
//  Levels: info | warn | error | debug (debug suppressed in prod)
// ═══════════════════════════════════════════════════════════════════

const isDev = process.env.NODE_ENV !== 'production';

const ts    = () => new Date().toISOString();
const C     = {
  reset: '\x1b[0m', bold: '\x1b[1m', dim: '\x1b[2m',
  blue:  '\x1b[34m', yellow: '\x1b[33m',
  red:   '\x1b[31m', green: '\x1b[32m', gray: '\x1b[90m',
};

const fmt = (level, color, msg, meta) => {
  const line = `${C.gray}${ts()}${C.reset} ${color}${C.bold}[${level.toUpperCase()}]${C.reset} ${msg}`;
  if (meta) console.log(line, meta);
  else      console.log(line);
};

const logger = {
  info:  (msg, meta) => fmt('info',  C.blue,   msg, meta),
  warn:  (msg, meta) => fmt('warn',  C.yellow, msg, meta),
  error: (msg, meta) => fmt('error', C.red,    msg, meta),
  debug: (msg, meta) => { if (isDev) fmt('debug', C.gray, msg, meta); },
  success: (msg, meta) => fmt('ok',  C.green,  msg, meta),
};

module.exports = logger;