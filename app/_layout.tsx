import React from "react";
import { View } from "react-native"; // <-- use View
import { Slot } from "expo-router";
import { ScanProvider } from "@/context/ScanContext";
import { HideOnScrollProvider } from "@/hooks/useHideOnScroll";
import { useColorScheme } from "@/components/useColorScheme";
import { Palettes } from "@/constants/Colors";

export default function RootLayout() {
  const scheme = useColorScheme(); // "light" | "dark" | undefined
  const theme = scheme && Palettes[scheme] ? Palettes[scheme] : Palettes.default;

  return (
    <ScanProvider>
      <HideOnScrollProvider>
        <View
          style={{
            backgroundColor: theme.background,
            flex: 1, // fills the whole screen
          }}
        >
          <Slot />
        </View>
      </HideOnScrollProvider>
    </ScanProvider>
  );
}
