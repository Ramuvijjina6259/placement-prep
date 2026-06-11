const OpenAI = require('openai');

const apiKey = process.env.OPENAI_API_KEY || '';
const isGemini = apiKey && (apiKey.startsWith('AIzaSy') || apiKey.startsWith('AQ.'));

const openai = new OpenAI({
  apiKey: apiKey || 'dummy-key-to-prevent-startup-crash',
  ...(isGemini ? { baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/' } : {}),
});

/**
 * Send a message to OpenAI and get a response.
 * @param {Array} messages - Full conversation history [{role, content}]
 * @param {String} systemPrompt - System-level instruction for the assistant
 * @param {Object} options - Optional overrides (model, temperature, max_tokens)
 * @returns {String} assistant reply text
 */
const getChatCompletion = async (messages, systemPrompt = '', options = {}) => {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY environment variable is missing. Please configure it in your Vercel project settings.');
  }

  let {
    model,
    temperature = 0.7,
    max_tokens = 800,
  } = options;

  if (!model) {
    model = isGemini ? 'gemini-2.5-flash' : 'gpt-3.5-turbo';
  }

  const systemMessage = systemPrompt
    ? [{ role: 'system', content: systemPrompt }]
    : [];

  const maxRetries = 3;
  let delay = 1000; // 1 second initial delay

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await openai.chat.completions.create({
        model,
        temperature,
        max_tokens,
        messages: [...systemMessage, ...messages],
      });

      return response.choices[0].message.content.trim();
    } catch (err) {
      const isRateLimit = err.status === 429 || (err.message && err.message.includes('429'));
      if (isRateLimit && attempt < maxRetries) {
        console.warn(`⚠️ AI rate limit hit (attempt ${attempt}/${maxRetries}). Retrying in ${delay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
        delay *= 2; // exponential backoff
      } else {
        throw err;
      }
    }
  }
};

/**
 * Build a system prompt that injects knowledge base context.
 * @param {String} basePrompt - Base instructions for the bot
 * @param {String} knowledgeContext - Relevant knowledge base snippets
 * @returns {String}
 */
const buildSystemPrompt = (basePrompt, knowledgeContext = '') => {
  let prompt = basePrompt || 'You are a helpful, friendly learning assistant.';

  if (knowledgeContext) {
    prompt += `\n\nUse the following knowledge base context to answer the user's question accurately:\n---\n${knowledgeContext}\n---`;
  }

  prompt += '\nIf you are unsure about something, say so honestly rather than guessing.';
  return prompt;
};

module.exports = { getChatCompletion, buildSystemPrompt };
