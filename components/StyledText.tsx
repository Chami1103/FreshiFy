// components/StyledText.tsx
import React from "react";
import { Platform, TextStyle } from "react-native";
import { Text } from "./Themed";

export function MonoText(props: React.ComponentProps<typeof Text>) {
  const webStack =
    'Space Mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace';

  const nativeFallback = Platform.select({
    ios: "Menlo",
    android: "monospace",
    default: "monospace",
  });

  // ✅ Clean fallback logic
  const fontFamily =
    const fontFamily = Platform.OS === "web" ? webStack : Platform.select({
  ios: "SpaceMono",
  android: "monospace",
  default: "monospace",
});


  return (
    <Text
      {...props}
      style={[{ fontFamily } as TextStyle, props.style]}
    />
  );
}
