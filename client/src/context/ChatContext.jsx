import { createContext, useCallback, useContext, useMemo, useReducer, useRef } from "react";

export const ChatContext = createContext(null);

const initialState = {
  activeConversationId: null,
  messagesById: {},
  messageIds: [],
  streamingMessageId: null,
  isTyping: false,
  isGenerating: false,
  chatError: null,
  lastUserPrompt: "",
  connection: "disconnected", // "connected" | "connecting" | "disconnected"
};

function chatReducer(state, action) {
  switch (action.type) {
    case "SET_ACTIVE":
      return {
        ...state,
        activeConversationId: action.payload,
        chatError: null,
        isTyping: false,
        isGenerating: false,
        streamingMessageId: null,
      };
    case "SET_MESSAGES": {
      const list = Array.isArray(action.payload) ? action.payload : [];
      const byId = {};
      const ids = [];
      for (const msg of list) {
        const id = msg._id || msg.id || `msg-${ids.length}`;
        byId[id] = { ...msg, _id: id };
        ids.push(id);
      }
      return {
        ...state,
        messagesById: byId,
        messageIds: ids,
        isTyping: false,
        isGenerating: false,
        streamingMessageId: null,
      };
    }
    case "SEND": {
      const { userMessage, assistantPlaceholder, prompt } = action.payload;
      return {
        ...state,
        chatError: null,
        isGenerating: true,
        isTyping: false,
        lastUserPrompt: prompt,
        streamingMessageId: assistantPlaceholder._id,
        messagesById: {
          ...state.messagesById,
          [userMessage._id]: userMessage,
          [assistantPlaceholder._id]: assistantPlaceholder,
        },
        messageIds: [...state.messageIds, userMessage._id, assistantPlaceholder._id],
      };
    }
    case "TYPING":
      return { ...state, isTyping: Boolean(action.payload) };
    case "STREAM_CHUNK": {
      const chunk = action.payload || "";
      const targetId = state.streamingMessageId;
      if (targetId && state.messagesById[targetId]) {
        const existing = state.messagesById[targetId];
        return {
          ...state,
          isTyping: false,
          messagesById: {
            ...state.messagesById,
            [targetId]: {
              ...existing,
              content: (existing.content || "") + chunk,
              status: "streaming",
              isStreaming: true,
            },
          },
        };
      }
      const fallbackId = `stream-${Date.now()}`;
      return {
        ...state,
        isTyping: false,
        streamingMessageId: fallbackId,
        messagesById: {
          ...state.messagesById,
          [fallbackId]: {
            _id: fallbackId,
            role: "assistant",
            sender: "ai",
            content: chunk,
            status: "streaming",
            isStreaming: true,
            createdAt: new Date().toISOString(),
          },
        },
        messageIds: [...state.messageIds, fallbackId],
      };
    }
    case "STREAM_END": {
      const { messageId, message } = action.payload || {};
      const targetId = state.streamingMessageId;
      if (!targetId || !state.messagesById[targetId]) {
        return { ...state, isTyping: false, isGenerating: false, streamingMessageId: null };
      }
      const existing = state.messagesById[targetId];
      const finalId = messageId || existing._id;
      const nextById = { ...state.messagesById };
      delete nextById[targetId];
      nextById[finalId] = {
        ...existing,
        ...(message || {}),
        _id: finalId,
        content: message?.content || existing.content,
        status: "answered",
        isStreaming: false,
      };
      const nextIds = state.messageIds.map((id) => (id === targetId ? finalId : id));
      return {
        ...state,
        isTyping: false,
        isGenerating: false,
        streamingMessageId: null,
        messagesById: nextById,
        messageIds: nextIds,
      };
    }
    case "REFUSED": {
      const { message } = action.payload || {};
      const targetId = state.streamingMessageId;
      const finalId = message?._id || `refused-${Date.now()}`;
      const refusedMsg = {
        ...(message || {}),
        _id: finalId,
        role: "assistant",
        sender: "system",
        content:
          message?.content ||
          "This prompt falls outside my designated domain. Please ask a topic-relevant question.",
        status: "refused",
        isStreaming: false,
        createdAt: message?.createdAt || new Date().toISOString(),
      };
      const nextById = { ...state.messagesById };
      let nextIds = state.messageIds;
      if (targetId && nextById[targetId]) {
        delete nextById[targetId];
        nextIds = state.messageIds.map((id) => (id === targetId ? finalId : id));
      } else {
        nextIds = [...state.messageIds, finalId];
      }
      nextById[finalId] = refusedMsg;
      return {
        ...state,
        isTyping: false,
        isGenerating: false,
        streamingMessageId: null,
        messagesById: nextById,
        messageIds: nextIds,
      };
    }
    case "ERROR": {
      const errObj = action.payload || { code: "CHAT_ERROR", message: "Request failed." };
      const targetId = state.streamingMessageId;
      const nextById = { ...state.messagesById };
      let nextIds = state.messageIds;

      if (targetId && nextById[targetId] && !nextById[targetId].content?.trim()) {
        delete nextById[targetId];
        nextIds = state.messageIds.filter((id) => id !== targetId);
      } else if (targetId && nextById[targetId]) {
        nextById[targetId] = { ...nextById[targetId], status: "error", isStreaming: false };
      }

      return {
        ...state,
        isTyping: false,
        isGenerating: false,
        streamingMessageId: null,
        chatError: errObj,
        messagesById: nextById,
        messageIds: nextIds,
      };
    }
    case "STOP": {
      const targetId = state.streamingMessageId;
      const nextById = { ...state.messagesById };
      if (targetId && nextById[targetId]) {
        nextById[targetId] = { ...nextById[targetId], status: "answered", isStreaming: false };
      }
      return {
        ...state,
        isTyping: false,
        isGenerating: false,
        streamingMessageId: null,
        messagesById: nextById,
      };
    }
    case "RATE_MESSAGE": {
      const { messageId, rating } = action.payload;
      if (!state.messagesById[messageId]) return state;
      return {
        ...state,
        messagesById: {
          ...state.messagesById,
          [messageId]: { ...state.messagesById[messageId], rating },
        },
      };
    }
    case "SET_CONNECTION":
      return { ...state, connection: action.payload };
    default:
      return state;
  }
}

export function ChatProvider({ children }) {
  const [state, dispatch] = useReducer(chatReducer, initialState);

  // Batch high-frequency streaming tokens per animation frame to avoid excessive re-renders
  const chunkBufferRef = useRef("");
  const rafRef = useRef(null);

  const enqueueChunk = useCallback((token) => {
    chunkBufferRef.current += token;
    if (rafRef.current != null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const buffered = chunkBufferRef.current;
      chunkBufferRef.current = "";
      if (buffered) {
        dispatch({ type: "STREAM_CHUNK", payload: buffered });
      }
    });
  }, []);

  const flushPendingChunks = useCallback(() => {
    if (rafRef.current != null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (chunkBufferRef.current) {
      const buffered = chunkBufferRef.current;
      chunkBufferRef.current = "";
      dispatch({ type: "STREAM_CHUNK", payload: buffered });
    }
  }, []);

  const messages = useMemo(
    () => state.messageIds.map((id) => state.messagesById[id]).filter(Boolean),
    [state.messageIds, state.messagesById]
  );

  const value = useMemo(
    () => ({
      ...state,
      messages,
      dispatch,
      enqueueChunk,
      flushPendingChunks,
    }),
    [state, messages, enqueueChunk, flushPendingChunks]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChatContext() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChatContext must be used inside ChatProvider");
  return ctx;
}
