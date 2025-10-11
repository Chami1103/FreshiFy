// utils/getTheme.ts
import { Palettes, PaletteName } from "@/constants/Colors";

/**
 * Safe mapping from color scheme to palette name
 */
export const getPaletteByScheme = (scheme: "light" | "dark" | null | undefined): PaletteName => {
  if (scheme === "dark") return "default";
  return "pistachioDream"; // default light palette
};
