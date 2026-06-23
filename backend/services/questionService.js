const { callClaudeForQuestionList } = require('./aiService');
const {
  isTechnicalRole,
  GENERAL_SYSTEM_PROMPT,
  PROJECT_SYSTEM_PROMPT,
  ROLE_TECHNICAL_SYSTEM_PROMPT,
  ROLE_NONTECHNICAL_SYSTEM_PROMPT,
} = require('../utils/questionPrompts');
const {
  FALLBACK_GENERAL,
  FALLBACK_PROJECT,
  FALLBACK_ROLE_TECHNICAL,
  FALLBACK_ROLE_NONTECHNICAL,
} = require('../utils/fallbackQuestions');

/**
 * Generates general, role-agnostic interview questions.
 * @param {{count?: number}} options
 */
const generateGeneralQuestions = async ({ count = 5 } = {}) => {
  const userMessage = `Generate ${count} general interview questions suitable for any candidate, regardless of role.`;

  try {
    const questions = await callClaudeForQuestionList(GENERAL_SYSTEM_PROMPT, userMessage);
    return { questions: questions.slice(0, count), source: 'ai' };
  } catch {
    return { questions: FALLBACK_GENERAL.slice(0, count), source: 'fallback' };
  }
};

/**
 * Generates questions that probe a specific project the candidate describes.
 * @param {{projectName: string, projectDescription: string, techStack?: string, count?: number}} options
 */
const generateProjectQuestions = async ({
  projectName,
  projectDescription,
  techStack = '',
  count = 5,
} = {}) => {
  if (!projectName || !projectDescription) {
    throw Object.assign(new Error('projectName and projectDescription are required.'), { statusCode: 400 });
  }

  const userMessage = `Project name: ${projectName}
Project description: ${projectDescription}
${techStack ? `Tech stack: ${techStack}` : ''}

Generate ${count} interview questions specifically about this project.`;

  try {
    const questions = await callClaudeForQuestionList(PROJECT_SYSTEM_PROMPT, userMessage);
    return { questions: questions.slice(0, count), source: 'ai' };
  } catch {
    return { questions: FALLBACK_PROJECT(projectName).slice(0, count), source: 'fallback' };
  }
};

/**
 * Generates questions tailored to a specific job role.
 * Automatically routes between technical and non-technical prompt sets.
 * @param {{jobRole: string, experienceLevel?: string, count?: number, forceTechnical?: boolean}} options
 */
const generateRoleQuestions = async ({
  jobRole,
  experienceLevel = 'mid-level',
  count = 5,
  forceTechnical,
} = {}) => {
  if (!jobRole) {
    throw Object.assign(new Error('jobRole is required.'), { statusCode: 400 });
  }

  const technical = typeof forceTechnical === 'boolean' ? forceTechnical : isTechnicalRole(jobRole);
  const systemPrompt = technical ? ROLE_TECHNICAL_SYSTEM_PROMPT : ROLE_NONTECHNICAL_SYSTEM_PROMPT;
  const userMessage = `Job role: ${jobRole}
Experience level: ${experienceLevel}

Generate ${count} ${technical ? 'technical' : 'role-specific'} interview questions for this role.`;

  try {
    const questions = await callClaudeForQuestionList(systemPrompt, userMessage);
    return { questions: questions.slice(0, count), source: 'ai', isTechnical: technical };
  } catch {
    const fallback = technical ? FALLBACK_ROLE_TECHNICAL(jobRole) : FALLBACK_ROLE_NONTECHNICAL(jobRole);
    return { questions: fallback.slice(0, count), source: 'fallback', isTechnical: technical };
  }
};

/**
 * Generates a full mixed interview set: general + role + (optional) project questions.
 * Used to seed an entire mock interview session in one call.
 * @param {{jobRole: string, projects?: Array<{name: string, description: string, techStack?: string}>, generalCount?: number, roleCount?: number, projectCountEach?: number}} options
 */
const generateFullInterviewSet = async ({
  jobRole,
  projects = [],
  generalCount = 3,
  roleCount = 4,
  projectCountEach = 2,
} = {}) => {
  if (!jobRole) {
    throw Object.assign(new Error('jobRole is required.'), { statusCode: 400 });
  }

  const [generalResult, roleResult] = await Promise.all([
    generateGeneralQuestions({ count: generalCount }),
    generateRoleQuestions({ jobRole, count: roleCount }),
  ]);

  const projectResults = await Promise.all(
    projects.slice(0, 3).map((p) =>
      generateProjectQuestions({
        projectName: p.name,
        projectDescription: p.description,
        techStack: p.techStack,
        count: projectCountEach,
      })
    )
  );

  const projectQuestions = projectResults.flatMap((r) => r.questions);

  return {
    jobRole,
    isTechnical: roleResult.isTechnical,
    questions: {
      general: generalResult.questions,
      role: roleResult.questions,
      project: projectQuestions,
    },
    totalCount: generalResult.questions.length + roleResult.questions.length + projectQuestions.length,
    source: [generalResult.source, roleResult.source, ...projectResults.map((r) => r.source)].includes('ai')
      ? 'ai'
      : 'fallback',
  };
};

module.exports = {
  generateGeneralQuestions,
  generateProjectQuestions,
  generateRoleQuestions,
  generateFullInterviewSet,
};