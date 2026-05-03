const OpenAI = require('openai');

// OpenRouter is OpenAI-compatible — just a different baseURL
// Models tried in order; free models first, paid fallback
const MODEL_CANDIDATES = [
  'google/gemma-4-31b-it:free',
  'nvidia/nemotron-3-super-120b-a12b:free',
  'qwen/qwen3-next-80b-a3b-instruct:free',
  'minimax/minimax-m2.5:free',
  'nvidia/nemotron-3-nano-30b-a3b:free',
];

const handleChat = async (req, res) => {
  const { message, contextHistory = [] } = req.body;

  if (!message) {
    return res.status(400).json({ reply: 'Please provide a message.' });
  }

  const API_KEY = process.env.OPENAI_API_KEY;
  const isMock = !API_KEY || API_KEY === 'your-placeholder-api-key-here';

  if (isMock) {
    return res.json({
      reply: `[Demo Mode] You asked: "${message}". Add a valid API key to backend/.env to enable live AI.`
    });
  }

  const client = new OpenAI({
    apiKey: API_KEY,
    baseURL: 'https://openrouter.ai/api/v1',
    defaultHeaders: {
      'HTTP-Referer': 'http://localhost:5173',
      'X-Title': 'ResearchHub Bot',
    }
  });

  const systemMessage = {
    role: 'system',
    content: `You are ResearchBot, a helpful AI assistant embedded in ResearchHub — an academic research platform.
You help users with:
- Understanding peer review processes
- Paper formatting (APA, MLA, Chicago)
- Summarizing research concepts
- Constructive writing feedback
- General academic questions
Be concise, friendly, and professional. Keep responses under 300 words unless asked for more detail.`
  };

  const messages = [
    systemMessage,
    ...contextHistory.map(m => ({ role: m.role, content: m.content })),
    { role: 'user', content: message }
  ];

  // Try each model in sequence until one works
  let lastError = null;
  for (const model of MODEL_CANDIDATES) {
    try {
      const completion = await client.chat.completions.create({
        model,
        messages,
        max_tokens: 500,
        temperature: 0.7,
      });

      const reply = completion.choices?.[0]?.message?.content;
      if (!reply) throw new Error('Empty response from model');

      console.log(`✅ ResearchBot responded via [${model}]`);
      return res.json({ reply });
    } catch (err) {
      lastError = err;
      const status = err.status || 0;
      console.warn(`⚠️  Model [${model}] failed (${status}: ${err.message}), trying next...`);
      // Auth errors — stop immediately, no point trying other models
      if (status === 401 || status === 402) break;
      continue; // Try next model for all other errors (400, 404, 429, 500, etc.)
    }
  }

  console.error('ResearchBot: All models failed. Last error:', lastError?.message);

  let userMessage = "I'm having a bit of trouble right now. Please try again in a moment!";
  if (lastError?.status === 401) {
    userMessage = 'The AI API key is invalid. Please check OPENAI_API_KEY in backend/.env.';
  } else if (lastError?.status === 402) {
    userMessage = 'The AI account has no remaining credits. Please top up at openrouter.ai.';
  }

  return res.json({ reply: userMessage });
};

module.exports = { handleChat };
