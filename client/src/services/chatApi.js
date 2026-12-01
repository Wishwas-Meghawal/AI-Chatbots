import http, { unwrapResponse } from "@/services/http";
import { normalizeBotSlug } from "@/lib/constants";

export const chatApi = {
  getBots: async () => {
    const res = await http.get("/bots");
    const unwrapped = unwrapResponse(res);
    return Array.isArray(unwrapped) ? unwrapped : unwrapped?.bots || [];
  },

  getBotBySlug: async (slug) => {
    const bots = await chatApi.getBots();
    const normalized = normalizeBotSlug(slug);
    return (
      bots.find(
        (b) =>
          b.slug === slug?.toLowerCase() ||
          normalizeBotSlug(b.slug) === normalized
      ) || null
    );
  },

  getConversations: async (botSlug) => {
    const url = botSlug ? `/conversations?bot=${encodeURIComponent(botSlug)}` : "/conversations";
    const res = await http.get(url);
    const unwrapped = unwrapResponse(res);
    return Array.isArray(unwrapped) ? unwrapped : [];
  },

  getConversation: async (conversationId) => {
    const res = await http.get(`/conversations/${conversationId}`);
    return unwrapResponse(res);
  },

  createConversation: async ({ botSlug, title }) => {
    const res = await http.post("/conversations", { botSlug, title });
    return unwrapResponse(res);
  },

  renameConversation: async (conversationId, title) => {
    const res = await http.patch(`/conversations/${conversationId}`, { title });
    return unwrapResponse(res);
  },

  deleteConversation: async (conversationId) => {
    const res = await http.delete(`/conversations/${conversationId}`);
    return unwrapResponse(res);
  },

  getMessages: async (conversationId) => {
    const res = await http.get(`/conversations/${conversationId}/messages`);
    const unwrapped = unwrapResponse(res);
    return Array.isArray(unwrapped) ? unwrapped : [];
  },

  sendMessageRest: async (conversationId, content) => {
    const res = await http.post(`/conversations/${conversationId}/messages`, { content });
    return unwrapResponse(res);
  },

  rateMessage: async (messageId, rating) => {
    const res = await http.patch(`/messages/${messageId}/rating`, { rating });
    return unwrapResponse(res);
  },

  getAdminStats: async () => {
    const res = await http.get("/admin/stats");
    return unwrapResponse(res);
  },

  getAdminBots: async () => {
    const res = await http.get("/admin/bots");
    const unwrapped = unwrapResponse(res);
    return Array.isArray(unwrapped) ? unwrapped : [];
  },

  updateAdminBot: async (botId, payload) => {
    const res = await http.patch(`/admin/bots/${botId}`, payload);
    return unwrapResponse(res);
  },
};

export default chatApi;
