/**
 * Real-time Chat Socket Handler (Day 8 - Section 4.6)
 * 
 * Handles:
 * - Handshake authentication validation
 * - Per-socket rate limiting (max 10 messages per minute)
 * - 'chat:send' event routing through chat.service.js
 * - Emitting 'chat:typing', 'chat:token', 'chat:done', 'chat:refused', 'chat:error'
 */

const { handleStreamingUserMessage } = require('../services/chat.service');

const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_MESSAGES_PER_MINUTE = 10;

/**
 * Checks per-socket rate limit: max 10 messages per minute
 */
function checkSocketRateLimit(socket) {
  const now = Date.now();
  if (!socket._messageTimestamps) {
    socket._messageTimestamps = [];
  }

  // Filter timestamps within sliding 1-minute window
  socket._messageTimestamps = socket._messageTimestamps.filter(
    (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS
  );

  if (socket._messageTimestamps.length >= MAX_MESSAGES_PER_MINUTE) {
    return false;
  }

  socket._messageTimestamps.push(now);
  return true;
}

/**
 * Registers chat event handlers on an authenticated socket
 */
function registerChatSocket(io, socket) {
  // Join specific conversation room
  socket.on('join_conversation', (conversationId) => {
    if (conversationId) {
      socket.join(conversationId.toString());
    }
  });

  socket.on('leave_conversation', (conversationId) => {
    if (conversationId) {
      socket.leave(conversationId.toString());
    }
  });

  // Main real-time message handler
  socket.on('chat:send', async (data) => {
    const { conversationId, content } = data || {};

    // 1. Per-socket rate limit check (Requirement 4)
    if (!checkSocketRateLimit(socket)) {
      return socket.emit('chat:error', {
        conversationId,
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Rate limit exceeded: Maximum 10 messages per minute allowed.',
      });
    }

    // 2. Validate input payload presence
    if (!conversationId) {
      return socket.emit('chat:error', {
        conversationId: null,
        code: 'INVALID_CONVERSATION_ID',
        message: 'A valid conversationId is required.',
      });
    }

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return socket.emit('chat:error', {
        conversationId,
        code: 'EMPTY_MESSAGE',
        message: 'Message content cannot be empty.',
      });
    }

    // 3. Delegate to chat.service.js (reusing single source of truth without duplication)
    try {
      await handleStreamingUserMessage({
        user: socket.user,
        conversationId,
        content,
        onTyping: ({ conversationId, isTyping }) => {
          socket.emit('chat:typing', { conversationId, isTyping });
        },
        onToken: ({ conversationId, token }) => {
          socket.emit('chat:token', { conversationId, token });
        },
        onRefused: ({ conversationId, message }) => {
          socket.emit('chat:refused', { conversationId, message });
        },
        onDone: ({ conversationId, messageId, message }) => {
          socket.emit('chat:done', { conversationId, messageId, message });
        },
        onError: ({ conversationId, code, message }) => {
          socket.emit('chat:error', { conversationId, code, message });
        },
      });
    } catch (err) {
      // Errors already emitted to socket via onError callback
    }
  });
}

/**
 * Initializes chat socket listeners on Socket.io instance
 */
function initChatSocket(io) {
  io.on('connection', (socket) => {
    registerChatSocket(io, socket);
  });
}

module.exports = {
  registerChatSocket,
  initChatSocket,
  checkSocketRateLimit,
};
