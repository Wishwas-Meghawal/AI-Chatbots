/**
 * AI Provider Service Abstraction
 * 
 * Provides a unified interface for multiple AI backend providers:
 * - OpenAI (GPT models)
 * - Anthropic (Claude models)
 * - Google (Gemini models)
 * - MockProvider (local fallback for development & offline testing)
 * 
 * Switching provider is as simple as setting AI_PROVIDER=openai|anthropic|gemini|mock in .env
 */

class BaseAiProvider {
  constructor(name) {
    this.name = name;
  }

  async generateResponse({ prompt, systemPrompt, conversationHistory, botType, model }) {
    throw new Error(`generateResponse() not implemented in ${this.constructor.name}`);
  }
}

/**
 * Mock Provider for development, testing and when no external API key is set
 */
class MockAiProvider extends BaseAiProvider {
  constructor() {
    super('mock');
  }

  async generateResponse({ prompt, systemPrompt, conversationHistory = [], botType = 'assistant', model = 'mock-model' }) {
    // Generate role-specific intelligent responses
    const personaPrefix = {
      assistant: '🤖 Assistant',
      coder: '💻 Code Expert',
      creative: '🎨 Creative Mind',
      tutor: '📚 Academic Tutor',
    }[botType] || '🤖 AI';

    let answer = '';
    const lowerPrompt = prompt.toLowerCase();

    if (lowerPrompt.includes('hello') || lowerPrompt.includes('hi')) {
      answer = `Hello! I am your ${personaPrefix}. How can I assist you today with your project or questions?`;
    } else if (lowerPrompt.includes('help')) {
      answer = `I am here to help you! You can ask me coding questions, ask for creative writing, or request explanations on any topic.`;
    } else if (botType === 'coder') {
      answer = `Here is a solution based on your query:\n\`\`\`javascript\n// Function implementation for: ${prompt}\nfunction solve() {\n  console.log("Execution successful");\n  return true;\n}\n\`\`\``;
    } else {
      answer = `[${personaPrefix}]: I processed your request: "${prompt}". In Day 3, this response connects directly to live LLM streaming APIs.`;
    }

    return {
      content: answer,
      provider: 'mock',
      model: model || 'mock-v1',
      usage: {
        promptTokens: Math.ceil(prompt.length / 4),
        completionTokens: Math.ceil(answer.length / 4),
        totalTokens: Math.ceil((prompt.length + answer.length) / 4),
      },
    };
  }
}

/**
 * OpenAI Provider implementation
 */
class OpenAiProvider extends BaseAiProvider {
  constructor() {
    super('openai');
    this.apiKey = process.env.OPENAI_API_KEY;
    this.defaultModel = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  }

  async generateResponse({ prompt, systemPrompt, conversationHistory = [], botType = 'assistant', model }) {
    if (!this.apiKey) {
      throw new Error('OPENAI_API_KEY is not configured in .env');
    }

    const messages = [];
    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt });
    } else {
      messages.push({
        role: 'system',
        content: `You are a helpful ${botType} AI assistant on the Multi-Bot AI Chat Platform.`,
      });
    }

    conversationHistory.forEach((msg) => {
      messages.push({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.content,
      });
    });

    messages.push({ role: 'user', content: prompt });

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: model || this.defaultModel,
        messages,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    return {
      content: data.choices[0]?.message?.content || '',
      provider: 'openai',
      model: data.model,
      usage: {
        promptTokens: data.usage?.prompt_tokens || 0,
        completionTokens: data.usage?.completion_tokens || 0,
        totalTokens: data.usage?.total_tokens || 0,
      },
    };
  }
}

/**
 * Anthropic Claude Provider implementation
 */
class AnthropicProvider extends BaseAiProvider {
  constructor() {
    super('anthropic');
    this.apiKey = process.env.ANTHROPIC_API_KEY;
    this.defaultModel = process.env.ANTHROPIC_MODEL || 'claude-3-5-sonnet-20241022';
  }

  async generateResponse({ prompt, systemPrompt, conversationHistory = [], botType = 'assistant', model }) {
    if (!this.apiKey) {
      throw new Error('ANTHROPIC_API_KEY is not configured in .env');
    }

    const messages = [];
    conversationHistory.forEach((msg) => {
      messages.push({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.content,
      });
    });
    messages.push({ role: 'user', content: prompt });

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: model || this.defaultModel,
        system: systemPrompt || `You are a helpful ${botType} assistant.`,
        messages,
        max_tokens: 1024,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Anthropic API error (${response.status}): ${errText}`);
    }

    const data = await response.json();
    return {
      content: data.content?.[0]?.text || '',
      provider: 'anthropic',
      model: data.model,
      usage: {
        promptTokens: data.usage?.input_tokens || 0,
        completionTokens: data.usage?.output_tokens || 0,
        totalTokens: (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0),
      },
    };
  }
}

/**
 * Google Gemini Provider implementation
 */
class GeminiProvider extends BaseAiProvider {
  constructor() {
    super('gemini');
    this.apiKey = process.env.GEMINI_API_KEY;
    this.defaultModel = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
  }

  async generateResponse({ prompt, systemPrompt, conversationHistory = [], botType = 'assistant', model }) {
    if (!this.apiKey) {
      throw new Error('GEMINI_API_KEY is not configured in .env');
    }

    const targetModel = model || this.defaultModel;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent?key=${this.apiKey}`;

    const contents = [];
    conversationHistory.forEach((msg) => {
      contents.push({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }],
      });
    });
    contents.push({
      role: 'user',
      parts: [{ text: prompt }],
    });

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API error (${response.status}): ${errText}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return {
      content: text,
      provider: 'gemini',
      model: targetModel,
      usage: {
        totalTokens: data.usageMetadata?.totalTokenCount || 0,
      },
    };
  }
}

/**
 * Factory function to get provider instance
 */
function getAiProvider(providerType) {
  const selected = (providerType || process.env.AI_PROVIDER || 'mock').toLowerCase();
  switch (selected) {
    case 'openai':
      return new OpenAiProvider();
    case 'anthropic':
      return new AnthropicProvider();
    case 'gemini':
      return new GeminiProvider();
    case 'mock':
    default:
      return new MockAiProvider();
  }
}

// Default singleton instance
const aiProvider = getAiProvider();

module.exports = {
  BaseAiProvider,
  MockAiProvider,
  OpenAiProvider,
  AnthropicProvider,
  GeminiProvider,
  getAiProvider,
  aiProvider,
};
