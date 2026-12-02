"use client";

import * as React from "react";
import { DirectionProvider } from "@radix-ui/react-direction";
import { MotionConfig } from "framer-motion";
import { SmoothCursor } from "@/components/motion/smooth-cursor";

export type ThemeMode = "light" | "dark";

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

function applyDocumentTheme(theme: ThemeMode) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  if (theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}

export function useTheme(): ThemeContextValue {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within AppProviders.");
  }
  return ctx;
}

export interface AppProvidersProps {
  children: React.ReactNode;
  initialTheme?: ThemeMode;
}

export function AppProviders({
  children,
  initialTheme = "light",
}: AppProvidersProps) {
  const [theme, setThemeState] = React.useState<ThemeMode>(initialTheme);

  React.useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "dark" || current === "light") {
      setThemeState(current);
    }
  }, []);

  const setTheme = React.useCallback((next: ThemeMode) => {
    setThemeState(next);
    applyDocumentTheme(next);
    try {
      window.localStorage.setItem("mq-theme", next);
    } catch {
      // Ignore storage failures in restricted contexts
    }
    if (typeof document !== "undefined") {
      const secureFlag =
        typeof window !== "undefined" && window.location.protocol === "https:"
          ? "; Secure"
          : "";
      document.cookie = `mq_theme=${next}; Path=/; Max-Age=31536000; SameSite=Lax${secureFlag}`;
    }
  }, []);

  const toggleTheme = React.useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [setTheme, theme]);

  const contextValue = React.useMemo(
    () => ({ theme, setTheme, toggleTheme }),
    [setTheme, theme, toggleTheme],
  );

  return (
    <DirectionProvider dir="rtl">
      <MotionConfig reducedMotion="user">
        <ThemeContext.Provider value={contextValue}>
          {children}
          <SmoothCursor />
        </ThemeContext.Provider>
      </MotionConfig>
    </DirectionProvider>
  );
}
