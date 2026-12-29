import {
  createContext,
  useState,
  useEffect,
  useContext,
  type ReactNode,
} from "react";
export type Theme = "light" | "dark" | "system";
const Context = createContext<{
  theme: Theme;
  setTheme: (theme: Theme) => void;
} | null>(null);
export function ThemeProvider({
  children,
  storageKey = "pui-theme",
  defaultTheme = "system",
}: {
  children: ReactNode;
  storageKey?: string;
  defaultTheme?: Theme;
}) {
  const [theme, update] = useState<Theme>(defaultTheme);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      update(
        saved === "dark" || saved === "light" || saved === "system"
          ? saved
          : defaultTheme,
      );
    } catch {}
  }, [storageKey, defaultTheme]);
  function setTheme(next: Theme) {
    update(next);
    try {
      localStorage.setItem(storageKey, next);
    } catch {}
  }
  return (
    <Context.Provider value={{ theme, setTheme }}>
      <div data-theme={theme}>{children}</div>
    </Context.Provider>
  );
}
export function useTheme() {
  const ctx = useContext(Context);
  if (!ctx) throw Error("Wrap this component in ThemeProvider");
  return ctx;
}
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return (
    <select
      className="pui-theme"
      aria-label="Color theme"
      value={theme}
      onChange={(e) => setTheme(e.target.value as Theme)}
    >
      <option value="system">System</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  );
}
