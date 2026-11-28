/**
 * Chat Service (Day 6 - Sections 4.4 and 4.5)
 * 
 * Provides:
 * - buildHistory(conversationId, limit = 10)
 * - handleUserMessage({ user, conversationId, content })
 */

const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Bot = require('../models/Bot');
const { chat } = require('./aiProvider');
const { checkScope } = require('./guard.service');

/**
 * Builds history for LLM prompt context:
 * - Fetches last N messages in chronological order
 * - Filters out messages with status 'refused' or 'error'
 * - Returns array of [{ role, content }]
 */
async function buildHistory(conversationId, limit = 10) {
  const messages = await Message.find({
    $or: [{ conversation: conversationId }, { conversationId: conversationId }],
    status: { $nin: ['refused', 'error'] },
  })
    .sort({ createdAt: -1 })
    .limit(limit);

  // Reverse so earliest comes first in the prompt array
  return messages.reverse().map((m) => ({
    role: m.role || (m.sender === 'ai' ? 'assistant' : 'user'),
    content: m.content,
  }));
}

/**
 * Handles incoming user message end-to-end:
 * 1. Checks conversation ownership (404 if not found or unauthorized).
 * 2. Enforces auto-title (first ~40 chars) if conversation has no title.
 * 3. Saves the user message.
 * 4. Runs Topic Guard checkScope:
 *    - If emergency or out of scope: saves refused assistant message with status 'refused'.
 *    - If in scope: calls main model with systemPrompt + buildHistory and saves reply with tokens.
 * 5. Updates lastMessageAt timestamp.
 * 6. Returns the saved assistant message.
 */
async function handleUserMessage({ user, conversationId, content }) {
  // 1. Verify conversation & ownership
  const conversation = await Conversation.findById(conversationId).populate('bot');
  if (!conversation) {
    const err = new Error('Conversation not found');
    err.statusCode = 404;
    throw err;
  }

  const ownerId = conversation.user || conversation.userId;
  if (!ownerId || ownerId.toString() !== user._id.toString()) {
    // Return 404, not 403, per Day 6 specification
    const err = new Error('Conversation not found');
    err.statusCode = 404;
    throw err;
  }

  // Ensure bot metadata is available
  let bot = conversation.bot;
  if (!bot || !bot.systemPrompt) {
    bot = await Bot.findById(conversation.bot);
    if (!bot) {
      bot = await Bot.findOne({ isActive: true });
    }
  }

  // 2. Auto-title: if conversation has no title, set from first user message (first ~40 characters)
  if (!conversation.title || conversation.title.trim() === '' || conversation.title === 'New Conversation') {
    const trimmed = content.trim();
    conversation.title = trimmed.length > 40 ? trimmed.substring(0, 40) + '...' : trimmed;
  }

  // 3. Save incoming user message
  const userMessage = await Message.create({
    conversation: conversation._id,
    role: 'user',
    content: content.trim(),
    status: 'answered',
    createdAt: new Date(),
  });

  // 4. Run Topic Guard
  const recentHistory = await buildHistory(conversation._id, 4);
  const guardResult = await checkScope({
    bot,
    recentMessages: recentHistory,
    newMessage: content.trim(),
  });

  let assistantMessage;

  // 5a. Out of scope / Emergency -> save refused assistant message
  if (guardResult.isEmergency) {
    userMessage.status = 'refused';
    await userMessage.save();

    assistantMessage = await Message.create({
      conversation: conversation._id,
      role: 'assistant',
      content: guardResult.emergencyMessage,
      status: 'refused',
      tokensIn: 0,
      tokensOut: 0,
      createdAt: new Date(),
    });
  } else if (!guardResult.inScope) {
    userMessage.status = 'refused';
    await userMessage.save();

    assistantMessage = await Message.create({
      conversation: conversation._id,
      role: 'assistant',
      content:
        bot.refusalMessage ||
        'I cannot answer this question as it falls outside my designated area of expertise.',
      status: 'refused',
      tokensIn: 0,
      tokensOut: 0,
      createdAt: new Date(),
    });
  } else {
    // 5b. In scope -> Call main LLM model with systemPrompt + buildHistory
    const fullHistory = await buildHistory(conversation._id, 10);
    const aiResult = await chat({
      systemPrompt: bot.systemPrompt,
      messages: fullHistory,
    });

    assistantMessage = await Message.create({
      conversation: conversation._id,
      role: 'assistant',
      content: aiResult.reply,
      status: 'answered',
      tokensIn: aiResult.usage?.promptTokens || 0,
      tokensOut: aiResult.usage?.completionTokens || 0,
      createdAt: new Date(),
    });
  }

  // 6. Update lastMessageAt & save conversation
  conversation.lastMessageAt = new Date();
  await conversation.save();

  return assistantMessage;
}

module.exports = {
  buildHistory,
  handleUserMessage,
};
