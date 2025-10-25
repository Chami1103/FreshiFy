//E:\Freshify\FreshiFy_Mobile_App_frontend\app\detection\DetectionSublayout.tsx
import React, { useEffect } from "react";
import { Stack, useNavigation } from "expo-router";
import Animated, { useAnimatedStyle, withTiming } from "react-native-reanimated";

import { Palettes as Colors } from "@/constants/Colors";
import { useColorScheme } from "@/components/useColorScheme";
import HeaderLogo from "@/components/HeaderLogo";
import HeaderButtons from "./HeaderButtons";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";

export default function DetectionSubLayout() {
  const colorScheme = useColorScheme();
  const theme = Colors.light;
  const navigation = useNavigation();
  const { showHeader } = useHideOnScroll();

  // ✅ Animate header fade + slide
  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(showHeader.value ? 1 : 0, { duration: 250 }),
    transform: [
      { translateY: withTiming(showHeader.value ? 0 : -70, { duration: 250 }) },
    ],
  }));

  useEffect(() => {
    navigation.setOptions({
      headerStyle: { backgroundColor: theme.card },
      headerTintColor: theme.text,
    });
  }, [navigation, theme]);

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerTintColor: theme.text,
        headerStyle: { backgroundColor: theme.card },
        headerTitle: "",
        // ✅ Full animated header (logo + buttons fade together)
        header: () => (
          <Animated.View
            style={[
              {
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingHorizontal: 16,
                paddingVertical: 12,
                backgroundColor: theme.card,
                borderBottomWidth: 0.4,
                borderBottomColor: "#E5E7EB",
              },
              headerAnimatedStyle,
            ]}
          >
            <HeaderLogo />
            <HeaderButtons />
          </Animated.View>
        ),
        animation: "fade",
      }}
    />
  );
}

