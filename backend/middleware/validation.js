const mongoose = require('mongoose');

/**
 * Validate user registration payload
 */
const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body;
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    errors.push('Name is required');
  } else if (name.trim().length > 50) {
    errors.push('Name cannot exceed 50 characters');
  }

  const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
  if (!email || !emailRegex.test(email.trim())) {
    errors.push('A valid email address is required');
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.push('Password is required and must be at least 6 characters long');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  next();
};

/**
 * Validate user login payload
 */
const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || typeof email !== 'string') {
    errors.push('Email is required');
  }

  if (!password || typeof password !== 'string') {
    errors.push('Password is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  next();
};

/**
 * Validate message creation payload
 */
const validateMessage = (req, res, next) => {
  const content = req.body.content || req.body.message || req.body.prompt;

  if (!content || typeof content !== 'string' || content.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Message content cannot be empty',
    });
  }

  req.body.content = content.trim();
  next();
};

/**
 * Validate chat query payload for AI completion
 */
const validateChatQuery = (req, res, next) => {
  const text = req.body.message || req.body.prompt || req.body.content;

  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a non-empty query (e.g. { "message": "your query" })',
    });
  }

  req.body.message = text.trim();
  next();
};

/**
 * Validate AI Test endpoint payload (Day 4 Plan)
 * Caps message length with MAX_INPUT_CHARS and validates presence of botSlug and message
 */
const validateAiTestBody = (req, res, next) => {
  const { botSlug, message } = req.body;
  const maxChars = parseInt(process.env.MAX_INPUT_CHARS, 10) || 2000;

  if (!botSlug || typeof botSlug !== 'string' || botSlug.trim().length === 0) {
    return res.status(400).json({
      success: false,
      error: 'botSlug is required and must be a non-empty string',
    });
  }

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({
      success: false,
      error: 'message is required and must be a non-empty string',
    });
  }

  if (message.length > maxChars) {
    return res.status(400).json({
      success: false,
      error: `Message exceeds maximum allowed length of ${maxChars} characters (provided: ${message.length})`,
    });
  }

  req.body.botSlug = botSlug.trim();
  req.body.message = message.trim();
  next();
};

/**
 * Validate MongoDB ObjectId in request parameters
 */
const validateObjectId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: `Invalid ID format for parameter '${paramName}'`,
      });
    }
    next();
  };
};

/**
 * Validate conversation rename payload (PATCH /api/conversations/:id)
 */
const validateRenameConversation = (req, res, next) => {
  const { title } = req.body;

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({
      success: false,
      error: 'title is required and must be a non-empty string',
    });
  }

  if (title.trim().length > 100) {
    return res.status(400).json({
      success: false,
      error: 'title cannot exceed 100 characters',
    });
  }

  req.body.title = title.trim();
  next();
};

/**
 * Validate message rating payload (PATCH /api/messages/:id/rating)
 * Rating must be 'up', 'down', or null
 */
const validateRatingBody = (req, res, next) => {
  const { rating } = req.body;

  if (rating !== 'up' && rating !== 'down' && rating !== null) {
    return res.status(400).json({
      success: false,
      error: "Rating must be 'up', 'down', or null",
    });
  }

  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateMessage,
  validateChatQuery,
  validateAiTestBody,
  validateRenameConversation,
  validateRatingBody,
  validateObjectId,
};
