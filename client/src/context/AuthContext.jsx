import { createContext, useCallback, useEffect, useMemo, useReducer } from "react";
import authApi from "@/services/authApi";
import { getAccessToken, setAccessToken, setUnauthorizedHandler } from "@/services/http";

export const AuthContext = createContext(null);

const initialState = {
  status: "loading",
  user: null,
  token: null,
};

function authReducer(state, action) {
  switch (action.type) {
    case "HYDRATE":
    case "LOGIN_SUCCESS":
      return {
        status: "authenticated",
        user: action.payload.user,
        token: action.payload.token,
      };
    case "UPDATE_USER":
      return {
        ...state,
        user: action.payload ? { ...state.user, ...action.payload } : state.user,
      };
    case "LOGOUT":
      return {
        status: "unauthenticated",
        user: null,
        token: null,
      };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setAccessToken(null);
      dispatch({ type: "LOGOUT" });
    });
  }, []);

  // Hydrate via HTTP-only refresh cookie on boot; verify with /auth/me if token exists
  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      try {
        const res = await authApi.refresh();
        const token = res?.accessToken || res?.token;
        let user = res?.user;
        if (token) {
          setAccessToken(token);
          if (!user) {
            const meRes = await authApi.me();
            user = meRes?.user || meRes;
          }
        }
        if (active && token && user) {
          dispatch({ type: "HYDRATE", payload: { user, token } });
          return;
        }
      } catch {
        // Fallback: if an in-memory token was already seeded, verify /auth/me
        if (getAccessToken()) {
          try {
            const meRes = await authApi.me();
            if (active && meRes?.user) {
              dispatch({ type: "HYDRATE", payload: { user: meRes.user, token: getAccessToken() } });
              return;
            }
          } catch {
            // Fall through to unauthenticated
          }
        }
      }
      setAccessToken(null);
      if (active) dispatch({ type: "LOGOUT" });
    };

    hydrate();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const res = await authApi.login({ email, password });
    const token = res?.accessToken || res?.token;
    setAccessToken(token);
    dispatch({ type: "LOGIN_SUCCESS", payload: { user: res.user, token } });
    return res;
  }, []);

  const signup = useCallback(async ({ name, email, password, preferences }) => {
    const res = await authApi.register({ name, email, password, preferences });
    const token = res?.accessToken || res?.token;
    setAccessToken(token);
    dispatch({ type: "LOGIN_SUCCESS", payload: { user: res.user, token } });
    return res;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear local session regardless of network failure
    } finally {
      setAccessToken(null);
      dispatch({ type: "LOGOUT" });
    }
  }, []);

  const updateUser = useCallback((partial) => {
    dispatch({ type: "UPDATE_USER", payload: partial });
  }, []);

  const value = useMemo(
    () => ({
      status: state.status,
      user: state.user,
      token: state.token,
      accessToken: state.token,
      loading: state.status === "loading",
      isAuthenticated: state.status === "authenticated",
      login,
      signup,
      logout,
      updateUser,
    }),
    [state.status, state.user, state.token, login, signup, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
