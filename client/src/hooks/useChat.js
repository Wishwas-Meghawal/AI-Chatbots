import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../services/api';
import { useSocket } from './useSocket';

export const useChat = (botSlug) => {
  const { socket, isConnected } = useSocket();

  const [conversations, setConversations] = useState([]);
  const [currentConversation, setCurrentConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [chatError, setChatError] = useState(null);
  const [lastUserPrompt, setLastUserPrompt] = useState('');

  const currentConvRef = useRef(null);
  currentConvRef.current = currentConversation;

  // 1. Fetch conversations for this bot (newest first)
  const fetchConversations = useCallback(async () => {
    if (!botSlug) return;
    setIsLoadingConversations(true);
    try {
      const res = await api.get(`/conversations?bot=${botSlug}`);
      const list = res.data?.data || [];
      setConversations(list);

      // Auto-select the first conversation if none currently active
      if (list.length > 0) {
        selectConversation(list[0]._id, list);
      } else {
        setCurrentConversation(null);
        setMessages([]);
      }
    } catch (err) {
      console.warn('[useChat] Failed to load conversations:', err.message);
    } finally {
      setIsLoadingConversations(false);
    }
  }, [botSlug]);

  // 2. Select conversation and load its messages
  const selectConversation = useCallback(
    async (conversationId, existingList = null) => {
      const list = existingList || conversations;
      const target = list.find((c) => c._id === conversationId);
      if (target) {
        setCurrentConversation(target);
      } else {
        setCurrentConversation({ _id: conversationId, title: 'Chat' });
      }

      setChatError(null);
      setIsLoadingMessages(true);
      try {
        const res = await api.get(`/conversations/${conversationId}/messages`);
        const msgs = res.data?.data || [];
        setMessages(msgs);

        // Tell socket to join this conversation's room
        if (socket && socket.connected) {
          socket.emit('join_conversation', conversationId);
        }
      } catch (err) {
        console.warn('[useChat] Failed to load messages:', err.message);
      } finally {
        setIsLoadingMessages(false);
      }
    },
    [conversations, socket]
  );

  // 3. Start a new conversation
  const startNewChat = useCallback(async () => {
    setChatError(null);
    setIsGenerating(false);
    setIsTyping(false);
    try {
      const res = await api.post('/conversations', { botSlug });
      const newConv = res.data?.data;
      if (newConv) {
        setConversations((prev) => [newConv, ...prev]);
        setCurrentConversation(newConv);
        setMessages([]);

        if (socket && socket.connected) {
          socket.emit('join_conversation', newConv._id);
        }
        return newConv;
      }
    } catch (err) {
      console.warn('[useChat] Failed to create new conversation:', err.message);
    }
    return null;
  }, [botSlug, socket]);

  // Initial load on mount or botSlug change
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // 4. Socket real-time event listeners
  useEffect(() => {
    if (!socket) return;

    const onTyping = (data) => {
      if (
        currentConvRef.current &&
        data.conversationId.toString() === currentConvRef.current._id.toString()
      ) {
        setIsTyping(data.isTyping);
      }
    };

    const onToken = (data) => {
      if (
        !currentConvRef.current ||
        data.conversationId.toString() !== currentConvRef.current._id.toString()
      ) {
        return;
      }

      setIsTyping(false);
      // Append streamed token live to the last assistant message
      setMessages((prev) => {
        const lastIdx = prev.length - 1;
        if (lastIdx >= 0 && prev[lastIdx].role === 'assistant') {
          const updated = [...prev];
          updated[lastIdx] = {
            ...updated[lastIdx],
            content: (updated[lastIdx].content || '') + data.token,
            isStreaming: true,
          };
          return updated;
        } else {
          // If no assistant message is present yet, create one with first token
          return [
            ...prev,
            {
              _id: 'stream-' + Date.now(),
              role: 'assistant',
              content: data.token,
              status: 'answered',
              isStreaming: true,
              createdAt: new Date().toISOString(),
            },
          ];
        }
      });
    };

    const onDone = (data) => {
      if (
        !currentConvRef.current ||
        data.conversationId.toString() !== currentConvRef.current._id.toString()
      ) {
        return;
      }

      setIsTyping(false);
      setIsGenerating(false);

      // Finalize the streaming message
      setMessages((prev) => {
        const lastIdx = prev.length - 1;
        if (lastIdx >= 0 && prev[lastIdx].role === 'assistant') {
          const updated = [...prev];
          updated[lastIdx] = {
            ...updated[lastIdx],
            _id: data.messageId || updated[lastIdx]._id,
            content: data.message?.content || updated[lastIdx].content,
            status: 'answered',
            isStreaming: false,
          };
          return updated;
        }
        return prev;
      });

      // Update sidebar conversation preview/timestamp
      setConversations((prev) => {
        const updated = [...prev];
        const matchIdx = updated.findIndex((c) => c._id === data.conversationId);
        if (matchIdx >= 0) {
          updated[matchIdx] = {
            ...updated[matchIdx],
            lastMessageAt: new Date().toISOString(),
            title:
              updated[matchIdx].title ||
              (updated[matchIdx].title === 'New Conversation' ? 'Chat' : updated[matchIdx].title),
          };
        }
        return updated;
      });
    };

    const onRefused = (data) => {
      if (
        !currentConvRef.current ||
        data.conversationId.toString() !== currentConvRef.current._id.toString()
      ) {
        return;
      }

      setIsTyping(false);
      setIsGenerating(false);

      // Replace or finalize with refusal message
      setMessages((prev) => {
        const lastIdx = prev.length - 1;
        const refusalContent =
          data.message?.content ||
          'I cannot answer this question as it falls outside my designated area of expertise.';

        if (lastIdx >= 0 && prev[lastIdx].role === 'assistant') {
          const updated = [...prev];
          updated[lastIdx] = {
            ...updated[lastIdx],
            _id: data.message?._id || updated[lastIdx]._id,
            content: refusalContent,
            status: 'refused',
            isStreaming: false,
          };
          return updated;
        } else {
          return [
            ...prev,
            {
              _id: data.message?._id || 'refused-' + Date.now(),
              role: 'assistant',
              content: refusalContent,
              status: 'refused',
              createdAt: new Date().toISOString(),
            },
          ];
        }
      });
    };

    const onError = (data) => {
      if (
        currentConvRef.current &&
        data.conversationId &&
        data.conversationId.toString() !== currentConvRef.current._id.toString()
      ) {
        return;
      }

      setIsTyping(false);
      setIsGenerating(false);
      setChatError({
        code: data.code || 'CHAT_ERROR',
        message: data.message || 'An error occurred while generating a response.',
      });

      // If the last message was an empty temporary streaming message, remove it
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.role === 'assistant' && (!last.content || last.content.trim() === '')) {
          return prev.slice(0, -1);
        }
        return prev;
      });
    };

    socket.on('chat:typing', onTyping);
    socket.on('chat:token', onToken);
    socket.on('chat:done', onDone);
    socket.on('chat:refused', onRefused);
    socket.on('chat:error', onError);

    return () => {
      socket.off('chat:typing', onTyping);
      socket.off('chat:token', onToken);
      socket.off('chat:done', onDone);
      socket.off('chat:refused', onRefused);
      socket.off('chat:error', onError);
    };
  }, [socket]);

  // 5. Send message handler
  const sendMessage = useCallback(
    async (content) => {
      if (!content || !content.trim()) return;
      const trimmed = content.trim();

      setLastUserPrompt(trimmed);
      setChatError(null);
      setIsGenerating(true);

      let targetConvId = currentConversation?._id;

      // Auto-create conversation session if none exists
      if (!targetConvId) {
        try {
          const res = await api.post('/conversations', { botSlug });
          const newConv = res.data?.data;
          if (newConv) {
            targetConvId = newConv._id;
            setCurrentConversation(newConv);
            setConversations((prev) => [newConv, ...prev]);
            if (socket && socket.connected) {
              socket.emit('join_conversation', targetConvId);
            }
          }
        } catch (err) {
          setIsGenerating(false);
          setChatError({
            code: 'CONVERSATION_CREATE_FAILED',
            message: 'Could not create a new conversation. Please try again.',
          });
          return;
        }
      }

      // 1. Optimistically append user message
      const userMsg = {
        _id: 'user-' + Date.now(),
        role: 'user',
        content: trimmed,
        status: 'answered',
        createdAt: new Date().toISOString(),
      };

      // 2. Optimistically append placeholder for assistant response
      const assistantPlaceholder = {
        _id: 'assistant-' + Date.now(),
        role: 'assistant',
        content: '',
        status: 'answering',
        isStreaming: true,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);

      // 3. Emit socket event 'chat:send'
      if (!socket || !socket.connected) {
        setIsGenerating(false);
        setChatError({
          code: 'SOCKET_DISCONNECTED',
          message: 'Real-time connection is unavailable. Retrying...',
        });
        return;
      }

      socket.emit('chat:send', {
        conversationId: targetConvId,
        content: trimmed,
      });
    },
    [botSlug, currentConversation, socket]
  );

  // 6. Retry last message handler
  const retryLastMessage = useCallback(() => {
    if (lastUserPrompt) {
      sendMessage(lastUserPrompt);
    }
  }, [lastUserPrompt, sendMessage]);

  return {
    conversations,
    currentConversation,
    messages,
    isLoadingConversations,
    isLoadingMessages,
    isTyping,
    isGenerating,
    chatError,
    lastUserPrompt,
    selectConversation,
    startNewChat,
    sendMessage,
    retryLastMessage,
    refetchConversations: fetchConversations,
  };
};

export default useChat;
