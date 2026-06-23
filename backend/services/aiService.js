const { AppError } = require('../middleware/errorHandler');

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-20250514';

/**
 * Calls the Anthropic Messages API with a system prompt and user message.
 * Returns the raw text content of the response.
 */
const callClaude = async (systemPrompt, userMessage, maxTokens = 1024) => {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new AppError('AI service is not configured on the server.', 503);
  }

  let response;
  try {
    response = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: maxTokens,
        system: systemPrompt,
        messages: [{ role: 'user', content: userMessage }],
      }),
    });
  } catch (err) {
    throw new AppError('Could not reach the AI service. Please try again.', 502);
  }

  if (!response.ok) {
    let message = 'AI service returned an error.';
    try {
      const errBody = await response.json();
      message = errBody?.error?.message || message;
    } catch {
      // ignore parse failure, use default message
    }
    throw new AppError(message, response.status >= 500 ? 502 : 400);
  }

  const data = await response.json();
  const textBlock = data?.content?.find((block) => block.type === 'text');
  return textBlock?.text || '';
};

/**
 * Calls Claude expecting a JSON array of strings back.
 * Strips markdown fences defensively and validates the shape.
 * Throws if parsing fails — caller is responsible for fallback handling.
 */
const callClaudeForQuestionList = async (systemPrompt, userMessage, maxTokens = 800) => {
  const raw = await callClaude(systemPrompt, userMessage, maxTokens);
  const cleaned = raw.replace(/```json|```/g, '').trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new AppError('AI returned an unexpected response format.', 502);
  }

  if (!Array.isArray(parsed) || parsed.some((q) => typeof q !== 'string')) {
    throw new AppError('AI returned an unexpected response format.', 502);
  }

  return parsed.map((q) => q.trim()).filter(Boolean);
};

module.exports = { callClaude, callClaudeForQuestionList };