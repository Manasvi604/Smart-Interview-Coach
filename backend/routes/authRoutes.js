const express = require('express');
const { body } = require('express-validator');
const router   = express.Router();

const authController   = require('../controllers/authController');
const { validate }     = require('../middleware/validate');
const { protect }      = require('../middleware/authMiddleware');
const { authLimiter }  = require('../middleware/rateLimiter');

// ── POST /api/auth/register ────────────────────────────────────────
router.post(
  '/register',
  authLimiter,
  [
    body('name')
      .trim()
      .notEmpty().withMessage('Name is required')
      .isLength({ min: 2, max: 60 }).withMessage('Name must be 2-60 characters'),

    body('email')
      .trim()
      .notEmpty().withMessage('Email is required')
      .isEmail().withMessage('Please provide a valid email address')
      .normalizeEmail(),

    body('password')
      .notEmpty().withMessage('Password is required')
      .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),

    body('jobRole')
      .optional()
      .trim()
      .isLength({ max: 100 }).withMessage('Job role is too long'),
  ],
  validate,
  authController.register
);

// ── POST /api/auth/login ───────────────────────────────────────────
router.post(
  '/login',
  authLimiter,
  [
    body('email')
      .trim()
      .notEmpty().withMessage('Email is required')
      .isEmail().withMessage('Please provide a valid email address')
      .normalizeEmail(),

    body('password')
      .notEmpty().withMessage('Password is required'),
  ],
  validate,
  authController.login
);

// ── POST /api/auth/refresh ─────────────────────────────────────────
router.post(
  '/refresh',
  [
    body('refreshToken')
      .notEmpty().withMessage('Refresh token is required'),
  ],
  validate,
  authController.refresh
);

// ── GET /api/auth/profile ──────────────────────────────────────────
router.get('/profile', protect, authController.getProfile);

// ── POST /api/auth/logout ──────────────────────────────────────────
router.post('/logout', protect, authController.logout);

module.exports = router;