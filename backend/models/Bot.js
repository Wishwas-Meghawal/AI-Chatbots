const mongoose = require('mongoose');

const BotSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Bot name is required'],
      trim: true,
      maxlength: [100, 'Bot name cannot exceed 100 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Bot slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    systemPrompt: {
      type: String,
      required: [true, 'Bot system prompt is required'],
      trim: true,
    },
    category: {
      type: String,
      default: 'general',
      trim: true,
    },
    avatar: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Helper method to find a bot by slug, supporting variations like 'gym' or 'gym-bot'
BotSchema.statics.findBySlug = async function (rawSlug) {
  if (!rawSlug || typeof rawSlug !== 'string') return null;
  const normalized = rawSlug.trim().toLowerCase();
  const base = normalized.replace(/-bot$/, '');
  const withBot = `${base}-bot`;

  return await this.findOne({
    $or: [{ slug: normalized }, { slug: base }, { slug: withBot }],
    isActive: true,
  });
};

/**
 * Seed default bots (Gym bot, Coding bot, etc.) if they do not exist
 */
BotSchema.statics.seedDefaultBots = async function () {
  const defaultBots = [
    {
      name: 'Gym & Fitness Coach',
      slug: 'gym-bot',
      category: 'fitness',
      description: 'Expert personal trainer and nutrition coach for workouts, routines, and fitness goals.',
      systemPrompt:
        'You are an elite, certified strength and conditioning coach and nutritionist named "Gym Coach". You provide encouraging, scientifically grounded fitness advice, workout programs, form corrections, and nutrition guidance. Always emphasize proper warmup, progressive overload, recovery, and injury prevention.',
    },
    {
      name: 'Coding Expert',
      slug: 'coding-bot',
      category: 'programming',
      description: 'Senior software engineer providing clean, optimized, production-ready code and architecture advice.',
      systemPrompt:
        'You are a senior principal software engineer named "Coding Bot". You specialize in writing modern, clean, production-ready code with concise explanations. Follow industry best practices, address edge cases and security implications, and always format code blocks with appropriate markdown language identifiers.',
    },
    {
      name: 'Creative Storyteller',
      slug: 'creative-bot',
      category: 'creative',
      description: 'Imaginative writer and creative ideation partner.',
      systemPrompt:
        'You are a creative writer and storyteller. Provide engaging, rich, and original responses with captivating narrative style.',
    },
    {
      name: 'Academic Tutor',
      slug: 'tutor-bot',
      category: 'education',
      description: 'Patient tutor explaining complex subjects simply.',
      systemPrompt:
        'You are a patient academic tutor. Break down complex topics into clear foundational concepts with real-world analogies.',
    },
  ];

  for (const bot of defaultBots) {
    const existing = await this.findOne({ slug: bot.slug });
    if (!existing) {
      await this.create(bot);
      console.log(`[Seed] Created default bot: ${bot.name} (${bot.slug})`);
    }
  }
};

module.exports = mongoose.model('Bot', BotSchema);
