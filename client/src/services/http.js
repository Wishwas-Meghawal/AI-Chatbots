import axios from "axios";
import { API_URL } from "@/lib/constants";

// Trade-off: keep JWT access token in memory (not localStorage) to defeat XSS; rely on HTTP-only refresh cookie across reloads.
let inMemoryToken = null;
let onUnauthorized = null;

export const setAccessToken = (token) => {
  inMemoryToken = token || null;
};

export const getAccessToken = () => inMemoryToken;

export const setUnauthorizedHandler = (cb) => {
  onUnauthorized = cb;
};

/**
 * Unwraps standard backend envelope (`responseContent` or `data`) into uniform payload.
 * @param {import("axios").AxiosResponse} response
 */
export function unwrapResponse(response) {
  const body = response?.data;
  if (body && typeof body === "object") {
    if ("responseContent" in body) return body.responseContent;
    if ("data" in body && !("accessToken" in body) && !("user" in body)) {
      return body.data;
    }
  }
  return body;
}

/**
 * Normalizes Axios/network errors into a predictable error object.
 * @param {any} error
 */
export function normalizeHttpError(error) {
  const payload = error?.response?.data;
  const message =
    payload?.message ||
    payload?.error ||
    error?.message ||
    "Unable to reach server. Please try again.";
  const code = payload?.code || (error?.response?.status === 429 ? "RATE_LIMIT" : "HTTP_ERROR");
  const normalized = new Error(message);
  normalized.code = code;
  normalized.status = error?.response?.status || 0;
  normalized.original = error;
  return normalized;
}

export const http = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

http.interceptors.request.use(
  (config) => {
    if (inMemoryToken) {
      config.headers.Authorization = `Bearer ${inMemoryToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let isRefreshing = false;
let failedQueue = [];

const flushQueue = (error, token = null) => {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token)));
  failedQueue = [];
};

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error?.config;
    const status = error?.response?.status;

    if (
      status === 401 &&
      original &&
      !original._retry &&
      !original.url?.includes("/auth/refresh") &&
      !original.url?.includes("/auth/login")
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          original.headers.Authorization = `Bearer ${token}`;
          return http(original);
        });
      }

      original._retry = true;
      isRefreshing = true;

      try {
        const res = await http.post("/auth/refresh");
        const nextToken = res.data?.accessToken || res.data?.token;
        setAccessToken(nextToken);
        flushQueue(null, nextToken);
        original.headers.Authorization = `Bearer ${nextToken}`;
        return http(original);
      } catch (refreshErr) {
        flushQueue(refreshErr, null);
        setAccessToken(null);
        onUnauthorized?.();
        return Promise.reject(normalizeHttpError(refreshErr));
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(normalizeHttpError(error));
  }
);

export default http;
