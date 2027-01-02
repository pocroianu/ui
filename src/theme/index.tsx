import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { useGlide } from "../lib/indicator.js";

export type Theme = "light" | "dark" | "system";

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({
  children,
  storageKey = "pui-theme",
  defaultTheme = "system",
}: {
  children: ReactNode;
  storageKey?: string;
  defaultTheme?: Theme;
}) {
  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved === "light" || saved === "dark" || saved === "system") {
        return saved;
      }
    } catch {
      // Storage unavailable
    }
    return defaultTheme;
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved === "light" || saved === "dark" || saved === "system") {
        setThemeState(saved);
      } else {
        setThemeState(defaultTheme);
      }
    } catch {
      // Storage unavailable
    }
  }, [storageKey, defaultTheme]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", theme);
    }
  }, [theme]);

  function setTheme(next: Theme) {
    setThemeState(next);
    try {
      localStorage.setItem(storageKey, next);
    } catch {
      // Storage unavailable
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <MotionConfig reducedMotion="user">
        <div data-slot="theme-root" data-theme={theme} className="pui-root">
          {children}
        </div>
      </MotionConfig>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("Wrap this component in ThemeProvider");
  }
  return ctx;
}

const THEME_OPTIONS: readonly { value: Theme; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const glide = useGlide();

  return (
    <div
      {...glide.handlers}
      data-slot="theme-toggle"
      role="radiogroup"
      aria-label="Color theme"
      className={"pui-theme-toggle " + className}
    >
      {THEME_OPTIONS.map((option) => {
        const active = theme === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            className="pui-theme-option"
            data-active={active ? "true" : "false"}
            onClick={() => setTheme(option.value)}
          >
            {active ? <span ref={glide.ref} className="pui-theme-pill" aria-hidden="true" /> : null}
            <span className="pui-theme-label">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
