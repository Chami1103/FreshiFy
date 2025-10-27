//E:\Freshify\FreshiFy_Mobile_App_frontend\app\_layout.tsx
import React from "react";
import { Slot } from "expo-router";
import { ThemeProvider } from "@/context/ThemeContext";
import { ToastProvider } from "@/context/ToastContext";
import { ScanProvider } from "@/context/ScanContext";
import { HideOnScrollProvider } from "@/hooks/useHideOnScroll";

export default function RootLayout() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <ScanProvider>
          <HideOnScrollProvider>
            <Slot />
          </HideOnScrollProvider>
        </ScanProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
