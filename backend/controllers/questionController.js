const { sendSuccess } = require('../utils/response');
const { AppError } = require('../middleware/errorHandler');
const questionService = require('../services/questionService');

// ── POST /api/questions/general ────────────────────────────────────
exports.getGeneralQuestions = async (req, res, next) => {
  try {
    const { count } = req.body;

    const result = await questionService.generateGeneralQuestions({
      count: count ? Math.min(Math.max(parseInt(count, 10), 1), 15) : undefined,
    });

    return sendSuccess(res, 200, 'General interview questions generated.', result);
  } catch (err) {
    return next(err);
  }
};

// ── POST /api/questions/project ────────────────────────────────────
exports.getProjectQuestions = async (req, res, next) => {
  try {
    const { projectName, projectDescription, techStack, count } = req.body;

    if (!projectName || !projectDescription) {
      return next(new AppError('projectName and projectDescription are required.', 400));
    }

    const result = await questionService.generateProjectQuestions({
      projectName,
      projectDescription,
      techStack,
      count: count ? Math.min(Math.max(parseInt(count, 10), 1), 15) : undefined,
    });

    return sendSuccess(res, 200, 'Project-based interview questions generated.', result);
  } catch (err) {
    return next(err);
  }
};

// ── POST /api/questions/role ───────────────────────────────────────
exports.getRoleQuestions = async (req, res, next) => {
  try {
    const { jobRole, experienceLevel, count, forceTechnical } = req.body;

    if (!jobRole) {
      return next(new AppError('jobRole is required.', 400));
    }

    const result = await questionService.generateRoleQuestions({
      jobRole,
      experienceLevel,
      count: count ? Math.min(Math.max(parseInt(count, 10), 1), 15) : undefined,
      forceTechnical: typeof forceTechnical === 'boolean' ? forceTechnical : undefined,
    });

    return sendSuccess(res, 200, 'Role-based interview questions generated.', result);
  } catch (err) {
    return next(err);
  }
};

// ── POST /api/questions/full-set ───────────────────────────────────
//    Generates a complete mixed question set (general + role + project)
//    used to seed an entire mock interview session in one call.
exports.getFullQuestionSet = async (req, res, next) => {
  try {
    const { jobRole, projects, generalCount, roleCount, projectCountEach } = req.body;

    if (!jobRole) {
      return next(new AppError('jobRole is required.', 400));
    }

    if (projects && !Array.isArray(projects)) {
      return next(new AppError('projects must be an array of { name, description, techStack }.', 400));
    }

    const result = await questionService.generateFullInterviewSet({
      jobRole,
      projects,
      generalCount,
      roleCount,
      projectCountEach,
    });

    return sendSuccess(res, 200, 'Full interview question set generated.', result);
  } catch (err) {
    return next(err);
  }
};