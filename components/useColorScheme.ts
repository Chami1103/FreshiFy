import { useColorScheme as _useColorScheme } from "react-native";

/**
 * Hook to get the system color scheme ("light" | "dark").
 * Wraps React Native's useColorScheme so we can easily swap themes.
 */
export function useColorScheme(): "light" | "dark" {
  return _useColorScheme() ?? "light";
}



