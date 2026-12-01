import http, { unwrapResponse } from "@/services/http";

export const authApi = {
  register: async ({ name, email, password, preferences }) => {
    const res = await http.post("/auth/register", { name, email, password, preferences });
    return unwrapResponse(res);
  },

  login: async ({ email, password }) => {
    const res = await http.post("/auth/login", { email, password });
    return unwrapResponse(res);
  },

  refresh: async () => {
    const res = await http.post("/auth/refresh");
    return unwrapResponse(res);
  },

  me: async () => {
    const res = await http.get("/auth/me");
    return unwrapResponse(res);
  },

  logout: async () => {
    const res = await http.post("/auth/logout");
    return unwrapResponse(res);
  },

  updatePreferences: async (preferences) => {
    const res = await http.patch("/auth/preferences", preferences);
    return unwrapResponse(res);
  },
};

export default authApi;
