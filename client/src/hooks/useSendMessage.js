import { useCallback, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useChatContext } from "@/context/ChatContext";
import { useSocket } from "@/hooks/useSocket";
import chatApi from "@/services/chatApi";

/**
 * Coordinates Socket.io streaming, optimistic message send, stream cancellation, and ratings.
 */
export function useSendMessage({ botSlug, conversationId, onConversationCreated }) {
  const queryClient = useQueryClient();
  const { socket, isConnected } = useSocket();
  const {
    dispatch,
    enqueueChunk,
    flushPendingChunks,
    isTyping,
    isGenerating,
    chatError,
    lastUserPrompt,
    messages,
  } = useChatContext();

  const convIdRef = useRef(conversationId);
  convIdRef.current = conversationId;

  useEffect(() => {
    dispatch({ type: "SET_CONNECTION", payload: isConnected ? "connected" : "disconnected" });
  }, [isConnected, dispatch]);

  useEffect(() => {
    if (!socket) return undefined;

    const matchesActive = (incomingId) => {
      if (!convIdRef.current || !incomingId) return true;
      return String(incomingId) === String(convIdRef.current);
    };

    const onTyping = (data) => {
      if (!matchesActive(data?.conversationId)) return;
      dispatch({ type: "TYPING", payload: data?.isTyping });
    };

    const onToken = (data) => {
      if (!matchesActive(data?.conversationId)) return;
      enqueueChunk(data?.token || "");
    };

    const onDone = (data) => {
      if (!matchesActive(data?.conversationId)) return;
      flushPendingChunks();
      dispatch({
        type: "STREAM_END",
        payload: { messageId: data?.messageId, message: data?.message },
      });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    };

    const onRefused = (data) => {
      if (!matchesActive(data?.conversationId)) return;
      flushPendingChunks();
      dispatch({ type: "REFUSED", payload: { message: data?.message } });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    };

    const onError = (data) => {
      if (data?.conversationId && !matchesActive(data.conversationId)) return;
      flushPendingChunks();
      dispatch({
        type: "ERROR",
        payload: {
          code: data?.code || "CHAT_ERROR",
          message: data?.message || "An unexpected error occurred.",
        },
      });
    };

    socket.on("chat:typing", onTyping);
    socket.on("chat:token", onToken);
    socket.on("chat:done", onDone);
    socket.on("chat:refused", onRefused);
    socket.on("chat:error", onError);

    return () => {
      socket.off("chat:typing", onTyping);
      socket.off("chat:token", onToken);
      socket.off("chat:done", onDone);
      socket.off("chat:refused", onRefused);
      socket.off("chat:error", onError);
    };
  }, [socket, dispatch, enqueueChunk, flushPendingChunks, queryClient]);

  const sendMessage = useCallback(
    async (rawContent) => {
      const trimmed = (rawContent || "").trim();
      if (!trimmed) return;

      let targetId = convIdRef.current;

      if (!targetId) {
        try {
          const created = await chatApi.createConversation({ botSlug });
          targetId = created?._id;
          if (targetId) {
            convIdRef.current = targetId;
            dispatch({ type: "SET_ACTIVE", payload: targetId });
            onConversationCreated?.(created);
            queryClient.invalidateQueries({ queryKey: ["conversations"] });
            if (socket?.connected) {
              socket.emit("join_conversation", targetId);
            }
          }
        } catch {
          dispatch({
            type: "ERROR",
            payload: {
              code: "CONVERSATION_CREATE_FAILED",
              message: "Could not start a new conversation. Please retry.",
            },
          });
          return;
        }
      }

      const now = new Date().toISOString();
      const userMessage = {
        _id: `user-${Date.now()}`,
        role: "user",
        sender: "user",
        content: trimmed,
        status: "answered",
        createdAt: now,
      };
      const assistantPlaceholder = {
        _id: `assistant-${Date.now()}`,
        role: "assistant",
        sender: "ai",
        content: "",
        status: "streaming",
        isStreaming: true,
        createdAt: now,
      };

      dispatch({
        type: "SEND",
        payload: { userMessage, assistantPlaceholder, prompt: trimmed },
      });

      if (!socket || !socket.connected) {
        dispatch({
          type: "ERROR",
          payload: {
            code: "SOCKET_DISCONNECTED",
            message: "Real-time socket disconnected. Wait for reconnection and retry.",
          },
        });
        return;
      }

      socket.emit("chat:send", { conversationId: targetId, content: trimmed });
    },
    [botSlug, socket, dispatch, onConversationCreated, queryClient]
  );

  const stopGenerating = useCallback(() => {
    if (!isGenerating) return;
    flushPendingChunks();
    if (socket?.connected && convIdRef.current) {
      socket.emit("chat:stop", { conversationId: convIdRef.current });
    }
    dispatch({ type: "STOP" });
  }, [isGenerating, socket, dispatch, flushPendingChunks]);

  const rateMessage = useCallback(
    async (messageId, nextRating) => {
      if (!messageId) return;
      const prevMsg = messages.find((m) => m._id === messageId);
      const prevRating = prevMsg?.rating ?? null;

      // Optimistic update with rollback on error
      dispatch({ type: "RATE_MESSAGE", payload: { messageId, rating: nextRating } });
      try {
        await chatApi.rateMessage(messageId, nextRating);
      } catch {
        dispatch({ type: "RATE_MESSAGE", payload: { messageId, rating: prevRating } });
      }
    },
    [messages, dispatch]
  );

  const retryLastMessage = useCallback(() => {
    if (lastUserPrompt) {
      sendMessage(lastUserPrompt);
    }
  }, [lastUserPrompt, sendMessage]);

  return {
    sendMessage,
    stopGenerating,
    rateMessage,
    retryLastMessage,
    isTyping,
    isGenerating,
    chatError,
    isConnected,
  };
}

export default useSendMessage;
