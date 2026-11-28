const Bot = require('../models/Bot');
const { chat, classifyProviderError } = require('../services/aiProvider');

/**
 * @desc    Protected test endpoint for AI bots (Day 4 Plan)
 * @route   POST /api/ai/test
 * @access  Private (JWT protected)
 * @body    { botSlug, message }
 * 
 * Loads the bot's systemPrompt strictly from the database (never from the client),
 * calls chat({ systemPrompt, messages }), and returns { reply }.
 */
const testAiBot = async (req, res) => {
  try {
    const { botSlug, message } = req.body;

    // 1. Load bot from MongoDB (strictly database-driven prompt)
    const bot = await Bot.findBySlug(botSlug);
    if (!bot) {
      return res.status(404).json({
        success: false,
        error: `Bot with slug '${botSlug}' not found in database. Please verify the slug.`,
      });
    }

    // 2. Call non-streaming chat() with the verified systemPrompt from database
    const result = await chat({
      systemPrompt: bot.systemPrompt,
      messages: [{ role: 'user', content: message }],
    });

    // 3. Return clean response with reply
    res.status(200).json({
      success: true,
      bot: {
        name: bot.name,
        slug: bot.slug,
        category: bot.category,
      },
      reply: result.reply,
      usage: result.usage,
      provider: result.provider,
      model: result.model,
    });
  } catch (err) {
    // 4. Clean error handling: maps provider error into proper HTTP code without leaking keys or stack traces
    const safeError = classifyProviderError(err);
    res.status(safeError.statusCode || 500).json({
      success: false,
      error: safeError.message,
    });
  }
};

/**
 * @desc    List all available bots in the database
 * @route   GET /api/ai/bots
 * @access  Public
 */
const listBots = async (req, res) => {
  try {
    const bots = await Bot.find({ isActive: true }).select('name slug category description avatar');
    res.status(200).json({
      success: true,
      count: bots.length,
      data: bots,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve bots from database',
    });
  }
};

module.exports = {
  testAiBot,
  listBots,
};
