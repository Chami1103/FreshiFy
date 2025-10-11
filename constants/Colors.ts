// constants/Colors.ts

// 🌈 Extended Theme System (Light + Dark + Custom Palettes)

// New unified light & dark themes (modern design system)
const lightTheme = {
  name: 'light',
  background: "#F8FAFC", // Almost white (slate-50)
  card: "#FFFFFF",
  text: "#0F172A", // Dark slate (slate-900)
  subtext: "#64748B", // Medium slate (slate-500)
  tint: "#10B981", // Main logo green
  border: "#E2E8F0", // Light border (slate-200)
  statusFresh: '#10B981', // green-500
  statusSpoiled: '#EF4444', // red-500
  statusWarning: '#F59E0B', // amber-500
};

const darkTheme = {
  name: 'dark',
  background: "#111827", // Very dark blue-gray (gray-900)
  card: "#1F2937", // Darker blue-gray (gray-800)
  text: "#F1F5F9", // Off-white (slate-100)
  subtext: "#94A3B8", // Lighter gray (slate-400)
  tint: "#34D399", // Main logo mint green
  border: "#374151", // Dark border (gray-700)
  statusFresh: '#34D399', // emerald-400
  statusSpoiled: '#F87171', // red-400
  statusWarning: '#FBBF24', // amber-400
};

// 🧩 Legacy & Custom Palettes (For app feature themes)
export const Palettes = {
  // === Modern Themes ===
  default: darkTheme, // Default fallback (Dark)
  freshMint: lightTheme, // Thematic alias for light theme
  dark: darkTheme,
  light: lightTheme,

  // === Legacy / Feature Themes ===
  pistachioDream: { // 🌿 Light Mode
    background: "#E3F0A3",
    card: "#BADBA2",
    text: "#0A3C30",
    tint: "#42D674",
    nh3: "#38A711",
    subtext: "#56785A",
    border: "#A0C08B",
    status: "#42D674",
  },
  emeraldOdyssey: { // 💚 Deep Green Theme
    background: "#00674F",
    card: "#0A3C30",
    text: "#73E6CB",
    tint: "#3EBB9E",
    nh3: "#38A711",
    subtext: "#55BFA0",
    border: "#0F5C4B",
    status: "#3EBB9E",
  },
  greenJuice: { // 🥬 Fresh Green Theme
    background: "#4CBB17",
    card: "#88C057",
    text: "#293325",
    tint: "#48872B",
    nh3: "#4CBB17",
    subtext: "#456F27",
    border: "#3E6C25",
    status: "#4CBB17",
  },
  defaultLegacy: { // 🌑 Salt & Pepper (Old Default Dark)
    background: "#000000",
    card: "#111111",
    text: "#FFFFFF",
    tint: "#38A711",
    nh3: "#38A711",
    subtext: "#999999",
    border: "#222222",
    status: "#38A711",
  },
} as const;

// ✅ Type definition for theme names
export type PaletteName = keyof typeof Palettes;
export default Palettes;
