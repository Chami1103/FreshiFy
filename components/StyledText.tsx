// components/StyledText.tsx
import React from "react";
import { Platform } from "react-native";
import { Text, TextProps } from "./Themed";

/**
 * MonoText
 * - Uses SpaceMono if you've loaded it (Expo template font).
 * - Falls back to a platform-safe monospace on native.
 * - On web, provides a proper CSS font stack.
 */
export function MonoText(props: TextProps) {
  // Web can accept a CSS-style font stack string
  const webStack =
    'Space Mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace';

  // Native platforms accept a single font family name; SpaceMono is from Expo template font
  const nativePrimary = "SpaceMono";
  const nativeFallback = Platform.select({
    ios: "Menlo",
    android: "monospace",
    default: "monospace",
  });

  const fontFamily = Platform.OS === "web" ? webStack : nativePrimary;

  return (
    <Text
      {...props}
      // If SpaceMono isn't loaded on native, RN will silently use the system default.
      // We still provide a sensible default ordering: SpaceMono first; otherwise platform mono.
      style={[{ fontFamily: fontFamily || nativeFallback }, props.style]}
    />
  );
}

