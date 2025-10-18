//E:\Freshify\FreshiFy_Mobile_App_frontend\context\ToastContext.tsx
import React, { createContext, useContext, useCallback, useState } from "react";
import { View, Text, Animated, StyleSheet } from "react-native";

type ToastType = "success" | "error" | "info";

type ToastContextType = {
  showToast: (message: string, type?: ToastType) => void;
};

// ⚡ Global reference for use outside React components (like apiClient)
export let globalShowToast: ((message: string, type?: ToastType) => void) | null = null;

const ToastContext = createContext<ToastContextType | null>(null);

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [message, setMessage] = useState<string | null>(null);
  const [type, setType] = useState<ToastType>("info");
  const [fadeAnim] = useState(new Animated.Value(0));

  const showToast = useCallback((msg: string, toastType: ToastType = "info") => {
    setMessage(msg);
    setType(toastType);

    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(2000),
      Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim]);

  // 💾 Assign global reference for non-React usage (like apiClient)
  globalShowToast = showToast;

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
     {message && (
  <Animated.View
    style={[
      styles.toast,
      { opacity: fadeAnim, backgroundColor: getToastColor(type) },
    ]}
  >
    <Text style={styles.text}>{message}</Text>
  </Animated.View>
)}

    </ToastContext.Provider>
  );
};

// 🎨 Toast Color Helper
const getToastColor = (type: ToastType) => {
  switch (type) {
    case "error":
      return "#ef4444";
    case "success":
      return "#10b981";
    default:
      return "#3b82f6";
  }
};

// 💅 Styles
const styles = StyleSheet.create({
  toast: {
    position: "absolute",
    bottom: 40,
    left: "10%",
    right: "10%",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
    zIndex: 1000,
  },
  text: { color: "#fff", fontWeight: "700" },
});

// 🪄 Hook for use inside components
export const useToast = (): ToastContextType => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("❌ useToast must be used inside <ToastProvider>");

  return ctx;
};
