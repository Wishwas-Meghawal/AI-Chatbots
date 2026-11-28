/**
 * AI Provider Service Abstraction (Rule 5)
 * 
 * Provides a unified interface for multiple AI backend providers:
 * - OpenAI (GPT-4o, GPT-4o-mini, GPT-3.5-turbo)
 * - Anthropic (Claude 3.5 Sonnet, Claude 3 Haiku)
 * - Google (Gemini 1.5 Pro, Gemini 1.5 Flash)
 * - MockProvider (local fallback for development & offline testing)
 * 
 * Supports persona customization:
 * - 'assistant': General versatile conversational assistant
 * - 'coder': Fullstack programming specialist producing clean, typed, commented code
 * - 'creative': Creative writer, copywriter, and brainstorming partner
 * - 'tutor': Educational tutor teaching concepts step-by-step
 */

const PERSONA_SYSTEM_PROMPTS = {
  assistant:
    'You are a helpful, respectful, and honest AI assistant. Provide concise, clear, and accurate answers to the user questions.',
  coder:
    'You are an expert software engineer. Provide well-structured, production-ready code with explanations. Use appropriate markdown syntax and best engineering practices.',
  creative:
    'You are an imaginative creative writer and storyteller. Provide expressive, engaging, and original responses with vivid detail.',
  tutor:
    'You are a patient and knowledgeable academic tutor. Break down complex topics into simple, intuitive concepts with analogies and follow-up check questions.',
};

class BaseAiProvider {
  constructor(name) {
    this.name = name;
  }

  getSystemPrompt(botType, customPrompt) {
    if (customPrompt && customPrompt.trim().length > 0) {
      return customPrompt.trim();
    }
    return PERSONA_SYSTEM_PROMPTS[botType] || PERSONA_SYSTEM_PROMPTS.assistant;
  }

  async generateResponse({ prompt, systemPrompt, conversationHistory, botType, model }) {
    throw new Error(`generateResponse() not implemented in ${this.constructor.name}`);
  }
}

/**
 * Mock Provider for local development, test execution, and offline environments
 */
class MockAiProvider extends BaseAiProvider {
  constructor() {
    super('mock');
  }

  async generateResponse({
    prompt,
    systemPrompt,
    conversationHistory = [],
    botType = 'assistant',
    model = 'mock-v1',
  }) {
    const personaPrefix = {
      assistant: '🤖 Assistant',
      coder: '💻 Code Expert',
      creative: '🎨 Creative Mind',
      tutor: '📚 Academic Tutor',
    }[botType] || '🤖 AI';

    let answer = '';
    const lowerPrompt = prompt.toLowerCase();

    if (lowerPrompt.includes('hello') || lowerPrompt.includes('hi')) {
      answer = `Hello! I am your ${personaPrefix}. How can I assist you today? Ask me anything!`;
    } else if (lowerPrompt.includes('help')) {
      answer = `I am here to help you! You can ask coding questions, explore creative ideas, or study complex topics step-by-step.`;
    } else if (botType === 'coder') {
      answer = `Here is a solution based on your request:\n\`\`\`javascript\n// Clean implementation for: ${prompt}\nfunction executeSolution(input) {\n  console.log("Processing:", input);\n  return { success: true, processedAt: new Date().toISOString() };\n}\n\nmodule.exports = executeSolution;\n\`\`\`\nLet me know if you would like me to explain any line or write unit tests.`;
    } else if (botType === 'creative') {
      answer = `Here is a creative thought inspired by "${prompt}":\n\nIn a world where circuits whisper and ideas flow like starlight, innovation begins with a single curious thought. Let this be the spark for something extraordinary.`;
    } else if (botType === 'tutor') {
      answer = `Great question! Let's break down "${prompt}" into three simple concepts:\n1. **Foundational Concept**: The basic principle.\n2. **Mechanism**: How it works behind the scenes.\n3. **Practical Example**: How it applies in real life.\n\nWould you like to dive deeper into any of these steps?`;
    } else {
      answer = `[${personaPrefix}]: I received your prompt: "${prompt}". AI provider service processed your request successfully.`;
    }

    return {
      content: answer,
      provider: 'mock',
      model: model || 'mock-v1',
      botType,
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

  async generateResponse({
    prompt,
    systemPrompt,
    conversationHistory = [],
    botType = 'assistant',
    model,
  }) {
    if (!this.apiKey) {
      throw new Error(
        'OPENAI_API_KEY is not configured in .env. Please set OPENAI_API_KEY or switch to AI_PROVIDER=mock.'
      );
    }

    const sysPrompt = this.getSystemPrompt(botType, systemPrompt);
    const messages = [{ role: 'system', content: sysPrompt }];

    conversationHistory.forEach((msg) => {
      messages.push({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.content,
      });
    });

    messages.push({ role: 'user', content: prompt });

    const targetModel = model || this.defaultModel;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: targetModel,
        messages,
        temperature: botType === 'creative' ? 0.8 : 0.4,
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
      model: data.model || targetModel,
      botType,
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

  async generateResponse({
    prompt,
    systemPrompt,
    conversationHistory = [],
    botType = 'assistant',
    model,
  }) {
    if (!this.apiKey) {
      throw new Error(
        'ANTHROPIC_API_KEY is not configured in .env. Please set ANTHROPIC_API_KEY or switch to AI_PROVIDER=mock.'
      );
    }

    const sysPrompt = this.getSystemPrompt(botType, systemPrompt);
    const messages = [];

    conversationHistory.forEach((msg) => {
      messages.push({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.content,
      });
    });
    messages.push({ role: 'user', content: prompt });

    const targetModel = model || this.defaultModel;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: targetModel,
        system: sysPrompt,
        messages,
        max_tokens: 1024,
        temperature: botType === 'creative' ? 0.8 : 0.4,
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
      model: data.model || targetModel,
      botType,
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

  async generateResponse({
    prompt,
    systemPrompt,
    conversationHistory = [],
    botType = 'assistant',
    model,
  }) {
    if (!this.apiKey) {
      throw new Error(
        'GEMINI_API_KEY is not configured in .env. Please set GEMINI_API_KEY or switch to AI_PROVIDER=mock.'
      );
    }

    const targetModel = model || this.defaultModel;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent?key=${this.apiKey}`;

    const sysPrompt = this.getSystemPrompt(botType, systemPrompt);
    const contents = [];

    // Add conversation history
    conversationHistory.forEach((msg) => {
      contents.push({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }],
      });
    });

    // Add current user prompt
    contents.push({
      role: 'user',
      parts: [{ text: prompt }],
    });

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        systemInstruction: {
          parts: [{ text: sysPrompt }],
        },
      }),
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
      botType,
      usage: {
        totalTokens: data.usageMetadata?.totalTokenCount || 0,
      },
    };
  }
}

/**
 * Provider factory function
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
        defaultModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        configured: Boolean(process.env.OPENAI_API_KEY),
      },
      {
        id: 'gemini',
        name: 'Google Gemini',
        defaultModel: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
        configured: Boolean(process.env.GEMINI_API_KEY),
      },
      {
        id: 'anthropic',
        name: 'Anthropic Claude',
        defaultModel: process.env.ANTHROPIC_MODEL || 'claude-3-5-sonnet-20241022',
        configured: Boolean(process.env.ANTHROPIC_API_KEY),
      },
      {
        id: 'mock',
        name: 'Mock AI (Local Fallback)',
        defaultModel: 'mock-v1',
        configured: true,
      },
    ],
    supportedPersonas: Object.keys(PERSONA_SYSTEM_PROMPTS),
  };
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
  getProviderStatus,
  aiProvider,
  PERSONA_SYSTEM_PROMPTS,
};
