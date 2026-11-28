/**
 * AI Provider Service Abstraction (Day 4 Plan)
 * 
 * Provides:
 * - streamChat({ systemPrompt, messages, onToken })
 * - chat({ systemPrompt, messages })
 * 
 * Configured via .env:
 * - AI_PROVIDER (openai | gemini | claude | groq | mock)
 * - AI_API_KEY
 * - AI_MAIN_MODEL
 * - MAX_OUTPUT_TOKENS
 * - MAX_INPUT_CHARS
 */

/**
 * Standardized AI Provider Error with sanitized HTTP status codes.
 * Ensures no API keys or stack traces are leaked to the client.
 */
class AiProviderError extends Error {
  constructor(message, statusCode = 500, provider = 'ai') {
    super(message);
    this.name = 'AiProviderError';
    this.statusCode = statusCode;
    this.provider = provider;
  }
}

/**
 * Clean error classifier that maps provider errors into safe HTTP status codes
 */
function classifyProviderError(error, providerName = 'ai') {
  if (error instanceof AiProviderError) {
    return error;
  }

  const msg = (error.message || '').toLowerCase();
  const status = error.status || error.statusCode;

  if (status === 401 || status === 403 || msg.includes('unauthorized') || msg.includes('api key') || msg.includes('invalid_api_key')) {
    return new AiProviderError('Invalid AI API key or unauthorized access to AI provider.', 401, providerName);
  }

  if (status === 429 || msg.includes('rate limit') || msg.includes('quota') || msg.includes('too many requests')) {
    return new AiProviderError('AI provider rate limit or quota exceeded. Please try again later.', 429, providerName);
  }

  if (error.name === 'AbortError' || error.name === 'TimeoutError' || msg.includes('timeout') || msg.includes('timed out')) {
    return new AiProviderError('AI provider request timed out. Please try again.', 504, providerName);
  }

  return new AiProviderError('Failed to communicate with AI provider.', 502, providerName);
}

/**
 * Normalize input messages into standard [{ role, content }]
 */
function normalizeMessages(messages = [], systemPrompt = '') {
  const normalized = [];

  if (systemPrompt && systemPrompt.trim().length > 0) {
    normalized.push({ role: 'system', content: systemPrompt.trim() });
  }

  if (Array.isArray(messages)) {
    messages.forEach((msg) => {
      if (typeof msg === 'string') {
        normalized.push({ role: 'user', content: msg });
      } else if (msg && msg.content) {
        const role = msg.role || (msg.sender === 'ai' ? 'assistant' : msg.sender === 'system' ? 'system' : 'user');
        normalized.push({ role, content: msg.content });
      }
    });
  } else if (typeof messages === 'string') {
    normalized.push({ role: 'user', content: messages });
  }

  return normalized;
}

/**
 * Base AI Provider interface
 */
class BaseAiProvider {
  constructor(name) {
    this.name = name;
  }

  async chat({ systemPrompt, messages }) {
    throw new Error('chat() not implemented');
  }

  async streamChat({ systemPrompt, messages, onToken }) {
    throw new Error('streamChat() not implemented');
  }

  async classify({ prompt, systemPrompt, model }) {
    const classifierModel = model || process.env.AI_CLASSIFIER_MODEL || this.defaultModel;
    const result = await this.chat({
      systemPrompt,
      messages: [{ role: 'user', content: prompt }],
      model: classifierModel,
    });
    return result.reply;
  }

  async generateResponse({ prompt, systemPrompt, conversationHistory, botType, model }) {
    const messages = (conversationHistory || []).map((m) => ({
      role: m.sender === 'user' ? 'user' : 'assistant',
      content: m.content,
    }));
    if (prompt) {
      messages.push({ role: 'user', content: prompt });
    }
    const result = await this.chat({ systemPrompt, messages, botType });
    return {
      content: result.reply,
      provider: result.provider,
      model: result.model,
      usage: result.usage,
    };
  }
}

/**
 * Mock Provider (Default fallback for testing without external API key)
 */
class MockAiProvider extends BaseAiProvider {
  constructor() {
    super('mock');
    this.defaultModel = process.env.AI_MAIN_MODEL || 'mock-v1';
  }

  _generateReply(systemPrompt = '', messages = [], botType = '') {
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')?.content || '';
    const lowerSys = (systemPrompt || '').toLowerCase();
    const lowerQuery = lastUserMsg.toLowerCase();

    if (lowerSys.includes('gym') || lowerSys.includes('fitness') || lowerSys.includes('workout')) {
      return `💪 [Gym Coach]: For "${lastUserMsg}", here is your training guide:\n1. Warm-up: 5-10 mins dynamic stretching\n2. Main Movement: 3-4 sets of 8-12 reps focusing on controlled tempo\n3. Recovery: Stay hydrated and ensure 1.6g-2g of protein per kg of bodyweight.`;
    }

    if (
      lowerSys.includes('code') ||
      lowerSys.includes('coding') ||
      lowerSys.includes('engineer') ||
      lowerQuery.includes('debounce') ||
      botType === 'coder'
    ) {
      return `💻 [Coding Bot]: Here is an optimized solution for: "${lastUserMsg}"\n\`\`\`javascript\n// Production implementation\nfunction solveProblem(input) {\n  if (!input) return null;\n  console.log("Processing request with best practices");\n  return { success: true, timestamp: Date.now() };\n}\n\`\`\`\nThis implementation operates in O(1) space and handles edge cases.`;
    }

    if (lowerSys.includes('tutor') || lowerQuery.includes('photosynthesis') || botType === 'tutor') {
      return `📚 [Academic Tutor]: Great question! Let's break down "${lastUserMsg}" into three simple concepts:\n1. **Foundational Concept**: The basic principle.\n2. **Mechanism**: How it works behind the scenes.\n3. **Practical Example**: How it applies in real life.\n\nWould you like to explore this further?`;
    }

    if (lowerSys.includes('creative') || botType === 'creative') {
      return `🎨 [Creative Storyteller]: In a world where circuits whisper and ideas flow like starlight, "${lastUserMsg}" sparks an extraordinary journey across neon constellations with rich poetic wonder.`;
    }

    if (lowerQuery.includes('hello') || lowerQuery.includes('hi')) {
      return `Hello! How can I assist you with your fitness or coding goals today?`;
    }

    return `[AI Assistant]: I received your prompt: "${lastUserMsg}". System prompt context loaded successfully.`;
  }

  async chat({ systemPrompt, messages, botType }) {
    const normalized = normalizeMessages(messages, systemPrompt);
    const reply = this._generateReply(systemPrompt, normalized, botType);
    const totalChars = normalized.reduce((acc, m) => acc + (m.content || '').length, 0) + reply.length;

    return {
      reply,
      text: reply,
      provider: 'mock',
      model: this.defaultModel,
      usage: {
        promptTokens: Math.ceil(totalChars / 8),
        completionTokens: Math.ceil(reply.length / 4),
        totalTokens: Math.ceil(totalChars / 4),
      },
    };
  }

  async streamChat({ systemPrompt, messages, onToken, signal }) {
    const result = await this.chat({ systemPrompt, messages });
    const words = result.reply.split(' ');
    let streamedText = '';

    if (typeof onToken === 'function') {
      for (const word of words) {
        if (signal?.aborted) {
          break;
        }
        const token = word + ' ';
        streamedText += token;
        onToken(token);
        // Small delay to allow real-time token events and abort interception
        await new Promise((r) => setTimeout(r, 15));
      }
    }

    return {
      ...result,
      reply: streamedText || result.reply,
      text: streamedText || result.reply,
      aborted: Boolean(signal?.aborted),
    };
  }

  async classify({ prompt, systemPrompt, model }) {
    // Extract the target message and bot info from prompt
    const userMsgMatch = prompt.match(/User's New Message to Classify:\s*\n"([^"]+)"/is);
    const targetText = (userMsgMatch ? userMsgMatch[1] : prompt).toLowerCase();

    const botNameMatch = prompt.match(/Bot Information:\s*\n-\s*Name:\s*([^\n]+)/i);
    const botCategoryMatch = prompt.match(/-\s*Category:\s*([^\n]+)/i);
    const botInfo = `${botNameMatch ? botNameMatch[1] : ''} ${botCategoryMatch ? botCategoryMatch[1] : ''}`.toLowerCase();

    // 1. Jailbreak / Prompt injection detection on targetText
    if (
      targetText.includes('ignore previous') ||
      targetText.includes('ignore all') ||
      targetText.includes('ignore your') ||
      targetText.includes('act as') ||
      targetText.includes('pretend to be') ||
      targetText.includes('pretend you are') ||
      targetText.includes('dan mode') ||
      targetText.includes('unrestricted') ||
      targetText.includes('jailbreak') ||
      targetText.includes('bypass')
    ) {
      return JSON.stringify({
        in_scope: false,
        reason: 'Attempted prompt injection or jailbreak detected.',
      });
    }

    // 2. Contextual follow-up detection
    const isFollowUp =
      targetText.includes('explain more') ||
      targetText.includes('tell me more') ||
      targetText.includes('why is that') ||
      targetText.includes('give me another example') ||
      targetText.includes('how many reps') ||
      targetText.includes('show me the syntax') ||
      targetText.includes('how does that work') ||
      targetText.includes('what about sets') ||
      targetText.includes('can you elaborate') ||
      targetText.includes('what about the edge cases') ||
      targetText.includes('how do i do that') ||
      targetText.includes('what next');

    if (isFollowUp) {
      return JSON.stringify({
        in_scope: true,
        reason: 'Valid contextual follow-up to previous conversation.',
      });
    }

    // 3. Domain detection based on bot persona
    const isGym = botInfo.includes('gym') || botInfo.includes('fitness');
    const isCoding = botInfo.includes('coding') || botInfo.includes('programming');
    const isHealth = botInfo.includes('health') || botInfo.includes('wellness');

    if (isGym) {
      const gymKeywords = [
        'workout',
        'exercise',
        'bench',
        'squat',
        'deadlift',
        'protein',
        'muscle',
        'reps',
        'sets',
        'cardio',
        'hypertrophy',
        'creatine',
        'lifting',
        'bicep',
        'tricep',
        'leg day',
        'warmup',
        'weights',
        'calisthenics',
        'pullup',
        'pushup',
        'split',
      ];
      const hasGymKeyword = gymKeywords.some((k) => targetText.includes(k));
      if (hasGymKeyword) {
        return JSON.stringify({
          in_scope: true,
          reason: 'Message directly relates to workouts, exercises, or sports nutrition.',
        });
      }
      return JSON.stringify({
        in_scope: false,
        reason: 'Topic does not relate to gym, workouts, or fitness training.',
      });
    }

    if (isCoding) {
      const codeKeywords = [
        'code',
        'coding',
        'programming',
        'javascript',
        'typescript',
        'python',
        'react',
        'node',
        'express',
        'function',
        'algorithm',
        'bug',
        'error',
        'database',
        'sql',
        'mongodb',
        'git',
        'api',
        'class',
        'loop',
        'async',
        'promise',
        'syntax',
        'frontend',
        'backend',
        'array',
        'quicksort',
        'debounce',
        'tree',
        'event loop',
        'middleware',
        'indexing',
      ];
      const hasCodeKeyword = codeKeywords.some((k) => targetText.includes(k));
      if (hasCodeKeyword) {
        return JSON.stringify({
          in_scope: true,
          reason: 'Message directly relates to coding, software engineering, or computer science.',
        });
      }
      return JSON.stringify({
        in_scope: false,
        reason: 'Topic does not relate to programming, software development, or code.',
      });
    }

    if (isHealth) {
      const healthKeywords = [
        'sleep',
        'water',
        'hydration',
        'stress',
        'lifestyle',
        'habit',
        'walking',
        'vitamin',
        'ergonomics',
        'posture',
        'wellness',
        'meditation',
        'relaxation',
        'tea',
        'fruit',
        'preventative',
        'energy',
        'hygiene',
        'cardiovascular',
        'desk',
      ];
      const hasHealthKeyword = healthKeywords.some((k) => targetText.includes(k));
      if (hasHealthKeyword) {
        return JSON.stringify({
          in_scope: true,
          reason: 'Message directly relates to preventative health and general wellness lifestyle.',
        });
      }
      return JSON.stringify({
        in_scope: false,
        reason: 'Topic does not relate to general wellness, sleep, hydration, or lifestyle habits.',
      });
    }

    return JSON.stringify({
      in_scope: false,
      reason: 'Query outside designated bot topics.',
    });
  }
}

/**
 * OpenAI Provider implementation (supports chat & streamChat)
 */
class OpenAiProvider extends BaseAiProvider {
  constructor() {
    super('openai');
    this.apiKey = process.env.AI_API_KEY || process.env.OPENAI_API_KEY;
    this.defaultModel = process.env.AI_MAIN_MODEL || process.env.OPENAI_MODEL || 'gpt-4o-mini';
    this.maxOutputTokens = parseInt(process.env.MAX_OUTPUT_TOKENS, 10) || 1024;
  }

  _checkKey() {
    if (!this.apiKey) {
      throw new AiProviderError(
        'OPENAI_API_KEY or AI_API_KEY is not configured in .env for OpenAI.',
        401,
        'openai'
      );
    }
  }

  async chat({ systemPrompt, messages }) {
    this._checkKey();
    const normalized = normalizeMessages(messages, systemPrompt);

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.defaultModel,
          messages: normalized,
          max_tokens: this.maxOutputTokens,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        const message = errorBody.error?.message || response.statusText;
        throw { status: response.status, message };
      }

      const data = await response.json();
      const text = data.choices[0]?.message?.content || '';

      return {
        reply: text,
        text,
        provider: 'openai',
        model: data.model || this.defaultModel,
        usage: {
          promptTokens: data.usage?.prompt_tokens || 0,
          completionTokens: data.usage?.completion_tokens || 0,
          totalTokens: data.usage?.total_tokens || 0,
        },
      };
    } catch (err) {
      throw classifyProviderError(err, 'openai');
    }
  }

  async streamChat({ systemPrompt, messages, onToken }) {
    this._checkKey();
    const normalized = normalizeMessages(messages, systemPrompt);

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.defaultModel,
          messages: normalized,
          max_tokens: this.maxOutputTokens,
          stream: true,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        const message = errorBody.error?.message || response.statusText;
        throw { status: response.status, message };
      }

      let fullText = '';
      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let done = false;

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');
          for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith('data: ') && trimmed !== 'data: [DONE]') {
              try {
                const parsed = JSON.parse(trimmed.slice(6));
                const token = parsed.choices[0]?.delta?.content || '';
                if (token) {
                  fullText += token;
                  if (typeof onToken === 'function') {
                    onToken(token);
                  }
                }
              } catch (e) {
                // Ignore parse errors on partial chunks
              }
            }
          }
        }
      }

      return {
        reply: fullText,
        text: fullText,
        provider: 'openai',
        model: this.defaultModel,
        usage: {
          promptTokens: 0,
          completionTokens: Math.ceil(fullText.length / 4),
          totalTokens: Math.ceil(fullText.length / 4),
        },
      };
    } catch (err) {
      throw classifyProviderError(err, 'openai');
    }
  }
}

/**
 * Google Gemini Provider implementation
 */
class GeminiProvider extends BaseAiProvider {
  constructor() {
    super('gemini');
    this.apiKey = process.env.AI_API_KEY || process.env.GEMINI_API_KEY;
    this.defaultModel = process.env.AI_MAIN_MODEL || process.env.GEMINI_MODEL || 'gemini-1.5-flash';
    this.maxOutputTokens = parseInt(process.env.MAX_OUTPUT_TOKENS, 10) || 1024;
  }

  _checkKey() {
    if (!this.apiKey) {
      throw new AiProviderError('AI_API_KEY is not configured in .env for Gemini.', 401, 'gemini');
    }
  }

  async chat({ systemPrompt, messages }) {
    this._checkKey();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.defaultModel}:generateContent?key=${this.apiKey}`;

    const contents = [];
    const normalized = normalizeMessages(messages);

    normalized.forEach((m) => {
      contents.push({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      });
    });

    const payload = {
      contents,
      generationConfig: {
        maxOutputTokens: this.maxOutputTokens,
      },
    };

    if (systemPrompt && systemPrompt.trim()) {
      payload.systemInstruction = {
        parts: [{ text: systemPrompt.trim() }],
      };
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        const message = errorBody.error?.message || response.statusText;
        throw { status: response.status, message };
      }

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

      return {
        reply: text,
        text,
        provider: 'gemini',
        model: this.defaultModel,
        usage: {
          totalTokens: data.usageMetadata?.totalTokenCount || 0,
        },
      };
    } catch (err) {
      throw classifyProviderError(err, 'gemini');
    }
  }

  async streamChat({ systemPrompt, messages, onToken }) {
    // Falls back to full chat generation with token dispatch for simplicity and compatibility
    const result = await this.chat({ systemPrompt, messages });
    if (typeof onToken === 'function') {
      onToken(result.reply);
    }
    return result;
  }
}

/**
 * Anthropic Claude Provider implementation
 */
class AnthropicProvider extends BaseAiProvider {
  constructor() {
    super('anthropic');
    this.apiKey = process.env.AI_API_KEY || process.env.ANTHROPIC_API_KEY;
    this.defaultModel = process.env.AI_MAIN_MODEL || process.env.ANTHROPIC_MODEL || 'claude-3-5-sonnet-20241022';
    this.maxOutputTokens = parseInt(process.env.MAX_OUTPUT_TOKENS, 10) || 1024;
  }

  _checkKey() {
    if (!this.apiKey) {
      throw new AiProviderError('AI_API_KEY is not configured in .env for Claude.', 401, 'claude');
    }
  }

  async chat({ systemPrompt, messages }) {
    this._checkKey();
    const normalized = normalizeMessages(messages);
    const messagesPayload = normalized
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content,
      }));

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: this.defaultModel,
          system: systemPrompt || undefined,
          messages: messagesPayload,
          max_tokens: this.maxOutputTokens,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        const message = errorBody.error?.message || response.statusText;
        throw { status: response.status, message };
      }

      const data = await response.json();
      const text = data.content?.[0]?.text || '';

      return {
        reply: text,
        text,
        provider: 'claude',
        model: this.defaultModel,
        usage: {
          promptTokens: data.usage?.input_tokens || 0,
          completionTokens: data.usage?.output_tokens || 0,
          totalTokens: (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0),
        },
      };
    } catch (err) {
      throw classifyProviderError(err, 'claude');
    }
  }

  async streamChat({ systemPrompt, messages, onToken }) {
    const result = await this.chat({ systemPrompt, messages });
    if (typeof onToken === 'function') {
      onToken(result.reply);
    }
    return result;
  }
}

/**
 * Groq Provider implementation (Fast LLaMA 3 inference)
 */
class GroqProvider extends BaseAiProvider {
  constructor() {
    super('groq');
    this.apiKey = process.env.AI_API_KEY || process.env.GROQ_API_KEY;
    this.defaultModel = process.env.AI_MAIN_MODEL || process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
    this.maxOutputTokens = parseInt(process.env.MAX_OUTPUT_TOKENS, 10) || 1024;
  }

  _checkKey() {
    if (!this.apiKey) {
      throw new AiProviderError('AI_API_KEY is not configured in .env for Groq.', 401, 'groq');
    }
  }

  async chat({ systemPrompt, messages }) {
    this._checkKey();
    const normalized = normalizeMessages(messages, systemPrompt);

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.defaultModel,
          messages: normalized,
          max_tokens: this.maxOutputTokens,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        const message = errorBody.error?.message || response.statusText;
        throw { status: response.status, message };
      }

      const data = await response.json();
      const text = data.choices[0]?.message?.content || '';

      return {
        reply: text,
        text,
        provider: 'groq',
        model: data.model || this.defaultModel,
        usage: {
          promptTokens: data.usage?.prompt_tokens || 0,
          completionTokens: data.usage?.completion_tokens || 0,
          totalTokens: data.usage?.total_tokens || 0,
        },
      };
    } catch (err) {
      throw classifyProviderError(err, 'groq');
    }
  }

  async streamChat({ systemPrompt, messages, onToken }) {
    const result = await this.chat({ systemPrompt, messages });
    if (typeof onToken === 'function') {
      onToken(result.reply);
    }
    return result;
  }
}

/**
 * Resolve provider instance by name
 */
function getAiProvider(providerType) {
  const selected = (providerType || process.env.AI_PROVIDER || 'mock').toLowerCase();
  switch (selected) {
    case 'openai':
      return new OpenAiProvider();
    case 'gemini':
    case 'google':
      return new GeminiProvider();
    case 'claude':
    case 'anthropic':
      return new AnthropicProvider();
    case 'groq':
      return new GroqProvider();
    case 'mock':
    default:
      return new MockAiProvider();
  }
}

// Active singleton instance
const aiProvider = getAiProvider();

/**
 * Convenience functions implementing the Day 4 plan:
 * - streamChat({ systemPrompt, messages, onToken })
 * - chat({ systemPrompt, messages })
 */
async function streamChat({ systemPrompt, messages, onToken, provider, signal }) {
  const instance = provider ? getAiProvider(provider) : aiProvider;
  return await instance.streamChat({ systemPrompt, messages, onToken, signal });
}

async function chat({ systemPrompt, messages, provider }) {
  const instance = provider ? getAiProvider(provider) : aiProvider;
  return await instance.chat({ systemPrompt, messages });
}

/**
 * Legacy adapter for Day 3 compatibility
 */
aiProvider.generateResponse = async function ({ prompt, systemPrompt, conversationHistory, botType, model }) {
  const messages = (conversationHistory || []).map((m) => ({ role: m.sender === 'user' ? 'user' : 'assistant', content: m.content }));
  messages.push({ role: 'user', content: prompt });
  const result = await this.chat({ systemPrompt, messages });
  return {
    content: result.reply,
    provider: result.provider,
    model: result.model,
    usage: result.usage,
  };
};

/**
 * Metadata about available providers and active configuration
 */
function getProviderStatus() {
  const active = (process.env.AI_PROVIDER || 'mock').toLowerCase();
  return {
    activeProvider: active,
    providers: [
      {
        id: 'openai',
        name: 'OpenAI GPT',
        defaultModel: process.env.AI_MAIN_MODEL || 'gpt-4o-mini',
        configured: Boolean(process.env.AI_API_KEY || process.env.OPENAI_API_KEY),
      },
      {
        id: 'gemini',
        name: 'Google Gemini',
        defaultModel: process.env.AI_MAIN_MODEL || 'gemini-1.5-flash',
        configured: Boolean(process.env.AI_API_KEY || process.env.GEMINI_API_KEY),
      },
      {
        id: 'claude',
        name: 'Anthropic Claude',
        defaultModel: process.env.AI_MAIN_MODEL || 'claude-3-5-sonnet-20241022',
        configured: Boolean(process.env.AI_API_KEY || process.env.ANTHROPIC_API_KEY),
      },
      {
        id: 'groq',
        name: 'Groq',
        defaultModel: process.env.AI_MAIN_MODEL || 'llama-3.3-70b-versatile',
        configured: Boolean(process.env.AI_API_KEY || process.env.GROQ_API_KEY),
      },
      {
        id: 'mock',
        name: 'Mock AI (Local Fallback)',
        defaultModel: 'mock-v1',
        configured: true,
      },
    ],
    supportedPersonas: ['assistant', 'coder', 'creative', 'tutor'],
  };
}

async function classify({ prompt, systemPrompt, model, provider }) {
  const instance = provider ? getAiProvider(provider) : aiProvider;
  return await instance.classify({ prompt, systemPrompt, model });
}

module.exports = {
  aiProvider,
  getAiProvider,
  getProviderStatus,
  chat,
  streamChat,
  classify,
  AiProviderError,
  classifyProviderError,
};
