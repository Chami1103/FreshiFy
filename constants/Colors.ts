// constants/Colors.ts

const lightTheme = {
  name: "light",
  background: "#F8FAFC", // Almost white (slate-50)
  card: "#FFFFFF",
  text: "#0F172A", // Dark slate (slate-900)
  subtext: "#64748B", // Medium slate (slate-500)
  tint: "#10B981", // Main logo green
  border: "#E2E8F0", // Light border (slate-200)
  statusFresh: "#10B981", // green-500
  statusSpoiled: "#EF4444", // red-500
  statusWarning: "#F59E0B", // amber-500
};

const darkTheme = {
  name: "dark",
  background: "#111827", // Very dark blue-gray (gray-900)
  card: "#1F2937", // Darker blue-gray (gray-800)
  text: "#F1F5F9", // Off-white (slate-100)
  subtext: "#94A3B8", // Lighter gray (slate-400)
  tint: "#34D399", // Main logo mint green
  border: "#374151", // Dark border (gray-700)
  statusFresh: "#34D399", // emerald-400
  statusSpoiled: "#F87171", // red-400
  statusWarning: "#FBBF24", // amber-400
};

export const Palettes = {
  light: lightTheme,
  dark: darkTheme,
  default: darkTheme, // fallback
  freshMint: lightTheme, // optional alias
} as const;

export type PaletteName = keyof typeof Palettes;

export const Colors = Palettes;
export default Colors;
