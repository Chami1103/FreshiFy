// components/ThemeContext.tsx
import React, { createContext, useContext, useState, ReactNode } from "react";
import { PaletteName, Palettes } from "../constants/Colors";

type ThemeContextType = {
  palette: (typeof Palettes)[PaletteName]; // ✅ allows any palette, not just .default
  paletteName: PaletteName;
  setPalette: (name: PaletteName) => void;
};

const ThemeContext = createContext<ThemeContextType | null>(null);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [paletteName, setPaletteName] = useState<PaletteName>("default");

  const value: ThemeContextType = {
    palette: Palettes[paletteName],
    paletteName,
    setPalette: setPaletteName,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextType => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("<useTheme> must be used inside <ThemeProvider>");
  return ctx;
};
