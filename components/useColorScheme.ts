
import { useColorScheme as _useColorScheme } from "react-native";

/**
 * Hook to get system color scheme ("light" | "dark").
 */
export function useColorScheme() {
  return _useColorScheme() ?? "light";
}
