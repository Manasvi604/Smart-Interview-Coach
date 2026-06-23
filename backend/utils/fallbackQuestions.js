const FALLBACK_GENERAL = [
  'Tell me a bit about yourself and what brought you here today.',
  "What's a challenge you faced recently, and how did you handle it?",
  'Why are you interested in this particular role?',
  'Where do you see yourself professionally in three years?',
  'Describe a time you had to learn something quickly.',
];

const FALLBACK_PROJECT = (projectName = 'this project') => [
  `Walk me through your role in ${projectName} from start to finish.`,
  `What was the most technically challenging part of ${projectName}, and how did you solve it?`,
  `Tell me about a decision you made on ${projectName} that you'd reconsider today.`,
  `What was the measurable impact or outcome of ${projectName}?`,
  `If you had more time on ${projectName}, what would you have done differently?`,
];

const FALLBACK_ROLE_TECHNICAL = (jobRole = 'this role') => [
  `What technical skills do you think are most important for a ${jobRole}, and why?`,
  `Walk me through how you'd approach designing a scalable solution as a ${jobRole}.`,
  `Tell me about a technically challenging bug or issue you've solved recently.`,
  `How do you stay current with tools and best practices relevant to a ${jobRole}?`,
  `Describe a time you had to make a significant technical trade-off.`,
];

const FALLBACK_ROLE_NONTECHNICAL = (jobRole = 'this role') => [
  `What does success look like in your first 90 days as a ${jobRole}?`,
  `Tell me about a time you had to influence a stakeholder without direct authority.`,
  `How do you measure the impact of your work as a ${jobRole}?`,
  `Describe a time a project didn't go as planned. What did you do?`,
  `How do you prioritize when everything feels urgent?`,
];

module.exports = {
  FALLBACK_GENERAL,
  FALLBACK_PROJECT,
  FALLBACK_ROLE_TECHNICAL,
  FALLBACK_ROLE_NONTECHNICAL,
};