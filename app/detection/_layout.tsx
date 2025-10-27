//E:\Freshify\FreshiFy_Mobile_App_frontend\app\detection\_layout.tsx
import React from "react";
import { View } from "react-native";
import { Slot } from "expo-router";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { ScanProvider } from "@/context/ScanContext";
import { HideOnScrollProvider } from "@/hooks/useHideOnScroll";
import { ToastProvider } from "@/context/ToastContext"; // ✅ import added

function LayoutContent() {
  const { theme } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <Slot />
    </View>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <ToastProvider> {/* ✅ wrap here */}
        <ScanProvider>
          <HideOnScrollProvider>
            <LayoutContent />
          </HideOnScrollProvider>
        </ScanProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
