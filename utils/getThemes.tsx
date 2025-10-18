// utils/getTheme.ts
import { Palettes, PaletteName } from "@/constants/Colors";

/**
 * Returns the correct palette name for the given color scheme.
 */
export const getPaletteByScheme = (
  scheme: "light" | "dark" | null | undefined
): PaletteName => {
  if (scheme === "dark") return "dark";
  return "light";
};
