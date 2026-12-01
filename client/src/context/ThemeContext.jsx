import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import authApi from "@/services/authApi";
import { AuthContext } from "@/context/AuthContext";

export const ThemeContext = createContext(null);

function resolveInitialTheme() {
  if (typeof window === "undefined") return "dark";
  const saved = localStorage.getItem("theme");
  if (saved === "light" || saved === "dark") return saved;
  if (window.matchMedia?.("(prefers-color-scheme: light)")?.matches) {
    return "light";
  }
  return "dark";
}

export function ThemeProvider({ children }) {
  const auth = useContext(AuthContext);
  const user = auth?.user;

  const [theme, setThemeState] = useState(resolveInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    if (theme === "dark") {
      root.classList.add("dark");
      root.classList.remove("light");
    } else {
      root.classList.remove("dark");
      root.classList.add("light");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    const prefTheme = user?.preferences?.theme;
    if (prefTheme === "dark" || prefTheme === "light") {
      setThemeState(prefTheme);
    }
  }, [user?.preferences?.theme]);

  const setTheme = useCallback(
    async (nextTheme) => {
      if (nextTheme !== "dark" && nextTheme !== "light") return;
      setThemeState(nextTheme);
      if (user) {
        try {
          await authApi.updatePreferences({ theme: nextTheme });
        } catch {
          // Non-blocking preference sync
        }
      }
    },
    [user]
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === "dark",
      setTheme,
      toggleTheme,
    }),
    [theme, setTheme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
