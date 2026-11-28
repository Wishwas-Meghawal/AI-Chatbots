const express = require('express');
const router = express.Router();
const {
  createConversation,
  getConversations,
  getConversationById,
  deleteConversation,
  getMessages,
  createMessage,
  chatInConversation,
} = require('../controllers/conversationController');
const { protect } = require('../middleware/auth');
const { validateMessage, validateChatQuery, validateObjectId } = require('../middleware/validation');

// All conversation routes are protected by JWT
router.use(protect);

// Conversation collection endpoints
router.route('/')
  .post(createConversation)
  .get(getConversations);

// Individual conversation endpoints
router.route('/:id')
  .get(validateObjectId('id'), getConversationById)
  .delete(validateObjectId('id'), deleteConversation);

// Conversation messages endpoints
router.route('/:id/messages')
  .get(validateObjectId('id'), getMessages)
  .post(validateObjectId('id'), validateMessage, createMessage);

// Conversation AI Chat endpoint (stores query, calls AI, returns & stores AI reply)
router.route('/:id/chat')
  .post(validateObjectId('id'), validateChatQuery, chatInConversation);

module.exports = router;
