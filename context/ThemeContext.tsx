// context/ThemeContext.tsx
import React, { createContext, useContext, useMemo } from "react";
import Colors, { Palettes } from "@/constants/Colors";
import { useColorScheme } from "@/components/useColorScheme";

// -----------------------------
// 💡 Type definition
// -----------------------------
type ThemeContextType = {
  theme: typeof Palettes["light"];
  scheme: "light" | "dark";
};

// -----------------------------
// 🌈 Create the Context
// -----------------------------
const ThemeContext = createContext<ThemeContextType | null>(null);

// -----------------------------
// 🌐 Theme Provider
// -----------------------------
export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  // Detect system color scheme (light/dark)
  const scheme = useColorScheme() ?? "light";

  // Pick correct theme palette
  const theme = Colors[scheme];

  // Memoize context value for performance
  const value = useMemo(() => ({ theme, scheme }), [theme, scheme]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

// -----------------------------
// 🎨 useTheme() hook
// -----------------------------
export const useTheme = (): ThemeContextType => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("❌ useTheme must be used inside <ThemeProvider>");
  }
  return ctx;
};

export default ThemeContext;
