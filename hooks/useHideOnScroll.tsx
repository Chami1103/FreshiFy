import React, { createContext, useContext, useRef } from "react";
import type { NativeScrollEvent, NativeSyntheticEvent } from "react-native";
import {
  useSharedValue,
  useAnimatedScrollHandler,
  SharedValue,
} from "react-native-reanimated";

type ScrollCtx = {
  scrollY: SharedValue<number>;
  onScroll: (...args: any[]) => void;
  onNativeScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) => void;
  showHeader: SharedValue<boolean>;
  headerHeight: SharedValue<number>;
  headerTranslateY: SharedValue<number>;
};

const ScrollContext = createContext<ScrollCtx | null>(null);

export const HideOnScrollProvider = ({ children }: { children: React.ReactNode }) => {
  const scrollY = useSharedValue(0);
  const showHeader = useSharedValue(true);
  const lastY = useRef(0);

  // Header collapse values
  const headerHeight = useSharedValue(80); // initial header height
  const headerTranslateY = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      const y = event?.contentOffset?.y ?? 0;
      const diff = y - lastY.current;

      // Hide header if scrolling down, show if scrolling up
      if (Math.abs(diff) > 2) {
        showHeader.value = diff > 0 ? false : true;

        // Animate header collapse
        headerHeight.value = showHeader.value ? 80 : 0;
        headerTranslateY.value = showHeader.value ? 0 : -80;
      }

      scrollY.value = y;
      lastY.current = y;
    },
  });

  const onNativeScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    const diff = y - lastY.current;

    if (Math.abs(diff) > 2) {
      showHeader.value = diff > 0 ? false : true;

      headerHeight.value = showHeader.value ? 80 : 0;
      headerTranslateY.value = showHeader.value ? 0 : -80;
    }

    scrollY.value = y;
    lastY.current = y;
  };

  return (
    <ScrollContext.Provider
      value={{
        scrollY,
        onScroll,
        onNativeScroll,
        showHeader,
        headerHeight,
        headerTranslateY,
      }}
    >
      {children}
    </ScrollContext.Provider>
  );
};

export const useHideOnScroll = (): ScrollCtx => {
  const ctx = useContext(ScrollContext);
  if (!ctx) {
    throw new Error("❌ useHideOnScroll must be used inside <HideOnScrollProvider>");
  }
  return ctx;
};

