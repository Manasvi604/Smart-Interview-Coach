// ═══════════════════════════════════════════════════════════════════
//  routes/index.js — Master route registry
//
//  All feature routers are mounted here and then imported by server.js
//  as a single unit. This keeps server.js clean and makes it trivial
//  to add or reorder routes.
//
//  Route map:
//    GET  /api/health          → health check (no auth)
//    POST /api/auth/*          → authentication (register, login, …)
//    GET  /api/users/*         → user profile & dashboard (protected)
//    ANY  /api/interview/*     → interview sessions   (protected)
//    ANY  /api/questions/*     → AI question generation (protected)
//    ANY  /api/resume/*        → resume upload/build  (protected)
//    GET  /api/analysis/*      → performance reports  (protected)
//    POST /api/voice/*         → voice pitch analysis (protected)
// ═══════════════════════════════════════════════════════════════════

const express = require('express');
const router  = express.Router();

// ── Feature routers (stubs now, filled in the next phase) ─────────
const authRoutes      = require('./authRoutes');
const userRoutes      = require('./userRoutes');
const interviewRoutes = require('./interviewRoutes');
const questionRoutes  = require('./questionRoutes');
const resumeRoutes    = require('./resumeRoutes');
const analysisRoutes  = require('./analysisRoutes');
const voiceRoutes     = require('./voiceRoutes');

// ── Health check — no auth, no rate limit ─────────────────────────
router.get('/health', (req, res) => {
  res.json({
    success:   true,
    message:   'Smart Interview Coach API is running',
    timestamp: new Date().toISOString(),
    env:       process.env.NODE_ENV || 'development',
    version:   process.env.npm_package_version || '1.0.0',
    requestId: req.requestId,
  });
});

// ── Feature routes ────────────────────────────────────────────────
router.use('/auth',      authRoutes);
router.use('/users',     userRoutes);
router.use('/interview', interviewRoutes);
router.use('/questions', questionRoutes);
router.use('/resume',    resumeRoutes);
router.use('/analysis',  analysisRoutes);
router.use('/voice',     voiceRoutes);

module.exports = router;