// components/useColorScheme.ts
import { useColorScheme as _useColorScheme } from "react-native";

/**
 * Returns the system color scheme ("light" | "dark").
 * Falls back to "light" if undefined (like on web).
 */
export function useColorScheme(): "light" | "dark" {
  return _useColorScheme() ?? "light";
}

export default useColorScheme;
