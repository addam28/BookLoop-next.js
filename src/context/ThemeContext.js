"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export const THEME_STORAGE_KEY = "bookloop-theme";

const ThemeContext = createContext(null);

function getSystemPreference() {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyDocumentTheme(nextTheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const isDark = nextTheme === "dark";
  root.classList.toggle("dark", isDark);
  root.style.colorScheme = isDark ? "dark" : "light";
}

export function ThemeProvider({ children }) {
  // Deterministic initial state avoids SSR/client hydration mismatches;
  // the blocking inline <head> script applies the visual class before first paint.
  const [theme, setThemeState] = useState("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    let resolved = "light";
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "dark" || saved === "light") {
        resolved = saved;
      } else {
        resolved = getSystemPreference();
      }
    } catch {
      resolved = getSystemPreference();
    }

    setThemeState(resolved);
    applyDocumentTheme(resolved);
    setMounted(true);

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemChange = (event) => {
      try {
        const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (saved !== "dark" && saved !== "light") {
          const next = event.matches ? "dark" : "light";
          setThemeState(next);
          applyDocumentTheme(next);
        }
      } catch {
        // ignore storage errors
      }
    };

    const handleStorageSync = (event) => {
      if (
        event.key === THEME_STORAGE_KEY &&
        (event.newValue === "dark" || event.newValue === "light")
      ) {
        setThemeState(event.newValue);
        applyDocumentTheme(event.newValue);
      }
    };

    mediaQuery.addEventListener("change", handleSystemChange);
    window.addEventListener("storage", handleStorageSync);
    return () => {
      mediaQuery.removeEventListener("change", handleSystemChange);
      window.removeEventListener("storage", handleStorageSync);
    };
  }, []);

  const setTheme = useCallback((nextTheme) => {
    const resolved = nextTheme === "dark" ? "dark" : "light";
    setThemeState(resolved);
    applyDocumentTheme(resolved);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, resolved);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark: theme === "dark",
        mounted,
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
