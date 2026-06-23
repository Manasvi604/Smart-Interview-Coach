const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const questionController = require('../controllers/questionController');
const { validate } = require('../middleware/validate');
const { protect } = require('../middleware/authMiddleware');
const { aiLimiter } = require('../middleware/rateLimiter');

// All question-generation routes require auth and share the AI rate limiter
router.use(protect, aiLimiter);

// ── POST /api/questions/general ────────────────────────────────────
router.post(
  '/general',
  [
    body('count')
      .optional()
      .isInt({ min: 1, max: 15 }).withMessage('count must be between 1 and 15'),
  ],
  validate,
  questionController.getGeneralQuestions
);

// ── POST /api/questions/project ────────────────────────────────────
router.post(
  '/project',
  [
    body('projectName')
      .trim()
      .notEmpty().withMessage('projectName is required')
      .isLength({ max: 150 }).withMessage('projectName is too long'),

    body('projectDescription')
      .trim()
      .notEmpty().withMessage('projectDescription is required')
      .isLength({ max: 2000 }).withMessage('projectDescription is too long'),

    body('techStack')
      .optional()
      .trim()
      .isLength({ max: 300 }).withMessage('techStack is too long'),

    body('count')
      .optional()
      .isInt({ min: 1, max: 15 }).withMessage('count must be between 1 and 15'),
  ],
  validate,
  questionController.getProjectQuestions
);

// ── POST /api/questions/role ───────────────────────────────────────
router.post(
  '/role',
  [
    body('jobRole')
      .trim()
      .notEmpty().withMessage('jobRole is required')
      .isLength({ max: 150 }).withMessage('jobRole is too long'),

    body('experienceLevel')
      .optional()
      .trim()
      .isLength({ max: 50 }).withMessage('experienceLevel is too long'),

    body('forceTechnical')
      .optional()
      .isBoolean().withMessage('forceTechnical must be a boolean'),

    body('count')
      .optional()
      .isInt({ min: 1, max: 15 }).withMessage('count must be between 1 and 15'),
  ],
  validate,
  questionController.getRoleQuestions
);

// ── POST /api/questions/full-set ───────────────────────────────────
router.post(
  '/full-set',
  [
    body('jobRole')
      .trim()
      .notEmpty().withMessage('jobRole is required')
      .isLength({ max: 150 }).withMessage('jobRole is too long'),

    body('projects')
      .optional()
      .isArray({ max: 3 }).withMessage('projects must be an array of up to 3 items'),

    body('projects.*.name')
      .optional()
      .trim()
      .notEmpty().withMessage('each project requires a name'),

    body('projects.*.description')
      .optional()
      .trim()
      .notEmpty().withMessage('each project requires a description'),

    body('generalCount')
      .optional()
      .isInt({ min: 1, max: 10 }).withMessage('generalCount must be between 1 and 10'),

    body('roleCount')
      .optional()
      .isInt({ min: 1, max: 10 }).withMessage('roleCount must be between 1 and 10'),

    body('projectCountEach')
      .optional()
      .isInt({ min: 1, max: 5 }).withMessage('projectCountEach must be between 1 and 5'),
  ],
  validate,
  questionController.getFullQuestionSet
);

module.exports = router;