// constants/Colors.ts
export const Palettes = {
  light: {
    name: "light",
    background: "#F8FAFC",
    card: "#FFFFFF",
    text: "#0F172A",
    subtext: "#64748B",
    tint: "#10B981",
    border: "#E2E8F0",
    statusFresh: "#10B981",
    statusSpoiled: "#EF4444",
    statusWarning: "#F59E0B",
    categorys: "#E0F2FE",
    category: "#E0F2FE",
  },
  dark: {
    name: "dark",
    background: "#0F172A",
    card: "#1E293B",
    text: "#F1F5F9",
    subtext: "#94A3B8",
    tint: "#34D399",
    border: "#334155",
    statusFresh: "#34D399",
    statusSpoiled: "#F87171",
    statusWarning: "#FBBF24",
    categorys: "#1E40AF",
    category: "#1E40AF",
  },
} as const;

// ✅ important
export default Palettes;

