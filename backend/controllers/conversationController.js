const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const { getAiProvider } = require('../services/aiProvider');

/**
 * @desc    Create a new conversation session
 * @route   POST /api/conversations
 * @access  Private (JWT protected)
 */
const createConversation = async (req, res, next) => {
  try {
    const { title, botType } = req.body;

    const conversation = await Conversation.create({
      userId: req.user._id,
      title: title && title.trim().length > 0 ? title.trim() : 'New Conversation',
      botType: botType || 'assistant',
      lastMessage: '',
    });

    res.status(201).json({
      success: true,
      message: 'Conversation created successfully',
      data: conversation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all conversations for the authenticated user
 * @route   GET /api/conversations
 * @access  Private (JWT protected)
 */
const getConversations = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({
      userId: req.user._id,
      isArchived: false,
    }).sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: conversations.length,
      data: conversations,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single conversation by ID
 * @route   GET /api/conversations/:id
 * @access  Private (JWT protected)
 */
const getConversationById = async (req, res, next) => {
  try {
    const conversation = await Conversation.findById(req.params.id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    if (conversation.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this conversation',
      });
    }

    res.status(200).json({
      success: true,
      data: conversation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a conversation and all its messages
 * @route   DELETE /api/conversations/:id
 * @access  Private (JWT protected)
 */
const deleteConversation = async (req, res, next) => {
  try {
    const conversation = await Conversation.findById(req.params.id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    if (conversation.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this conversation',
      });
    }

    // Delete all associated messages first
    await Message.deleteMany({ conversationId: conversation._id });

    // Delete the conversation
    await conversation.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Conversation and all associated messages deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all messages for a specific conversation
 * @route   GET /api/conversations/:id/messages
 * @access  Private (JWT protected)
 */
const getMessages = async (req, res, next) => {
  try {
    const conversation = await Conversation.findById(req.params.id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    if (conversation.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view messages in this conversation',
      });
    }

    const messages = await Message.find({ conversationId: req.params.id }).sort({
      createdAt: 1,
    });

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Store a message into a conversation
 * @route   POST /api/conversations/:id/messages
 * @access  Private (JWT protected)
 */
const createMessage = async (req, res, next) => {
  try {
    const { content, sender = 'user', feedback, metadata } = req.body;

    const conversation = await Conversation.findById(req.params.id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    if (conversation.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to add messages to this conversation',
      });
    }

    const message = await Message.create({
      conversationId: conversation._id,
      sender,
      content: content.trim(),
      feedback: feedback || {},
      metadata: {
        botType: conversation.botType,
        ...(metadata || {}),
      },
    });

    // Update conversation's lastMessage and timestamp
    conversation.lastMessage = content.trim().substring(0, 100);
    // Auto-update title if it's the first message and title is default
    if (conversation.title === 'New Conversation' && sender === 'user') {
      conversation.title = content.trim().substring(0, 35) + (content.length > 35 ? '...' : '');
    }
    await conversation.save();

    res.status(201).json({
      success: true,
      data: message,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Chat directly within a conversation (stores user query, generates & stores AI reply)
 * @route   POST /api/conversations/:id/chat
 * @access  Private (JWT protected)
 */
const chatInConversation = async (req, res, next) => {
  try {
    const text = req.body.message || req.body.content || req.body.prompt;
    const { provider: requestedProvider, model, systemPrompt } = req.body;

    const conversation = await Conversation.findById(req.params.id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    if (conversation.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to chat in this conversation',
      });
    }

    // 1. Save user message
    const userMessage = await Message.create({
      conversationId: conversation._id,
      sender: 'user',
      content: text.trim(),
      metadata: { botType: conversation.botType },
    });

    // 2. Fetch recent conversation history for memory/context
    const historyDocs = await Message.find({ conversationId: conversation._id })
      .sort({ createdAt: 1 })
      .limit(20);

    const history = historyDocs.map((m) => ({
      sender: m.sender,
      content: m.content,
    }));

    // 3. Generate response using AI provider abstraction
    const activeProvider = getAiProvider(requestedProvider);
    const aiResult = await activeProvider.generateResponse({
      prompt: text.trim(),
      systemPrompt,
      conversationHistory: history,
      botType: conversation.botType,
      model,
    });

    // 4. Save AI response
    const aiMessage = await Message.create({
      conversationId: conversation._id,
      sender: 'ai',
      content: aiResult.content,
      metadata: {
        botType: conversation.botType,
        model: aiResult.model,
        tokens: aiResult.usage?.totalTokens || 0,
      },
    });

    // 5. Update conversation state
    conversation.lastMessage = aiResult.content.substring(0, 100);
    if (conversation.title === 'New Conversation') {
      conversation.title = text.trim().substring(0, 35) + (text.length > 35 ? '...' : '');
    }
    await conversation.save();

    res.status(200).json({
      success: true,
      data: {
        userMessage,
        aiMessage,
        provider: aiResult.provider,
        model: aiResult.model,
        usage: aiResult.usage,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createConversation,
  getConversations,
  getConversationById,
  deleteConversation,
  getMessages,
  createMessage,
  chatInConversation,
};
