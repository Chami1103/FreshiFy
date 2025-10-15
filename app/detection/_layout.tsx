// app/detection/_layout.tsx
import React, { useEffect } from "react";
import { Stack, useNavigation } from "expo-router";
import Animated, { useAnimatedStyle, withTiming } from "react-native-reanimated";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import Colors from "@/constants/Colors";
import { useColorScheme } from "@/components/useColorScheme";
import HeaderLogo from "@/components/HeaderLogo";
import HeaderButtons from "./HeaderButtons";
import { HideOnScrollProvider, useHideOnScroll } from "@/hooks/useHideOnScroll";

function DetectionStackInner() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "light"];
  const navigation = useNavigation();
  const { showHeader } = useHideOnScroll();

  // Animate full header box fade & slide
  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(showHeader.value ? 1 : 0, { duration: 300 }),
    transform: [
      { translateY: withTiming(showHeader.value ? 0 : -90, { duration: 300 }) },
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
        header: () => (
          <Animated.View
            style={[
              styles.headerContainer,
              { backgroundColor: theme.card },
              headerAnimatedStyle,
            ]}
          >
            <View style={styles.headerContent}>
              <TouchableOpacity onPress={() => navigation.navigate("(tabs)/Home" as never)}>
                <HeaderLogo />
              </TouchableOpacity>
              <HeaderButtons />
            </View>
          </Animated.View>
        ),
        animation: "fade",
        headerTintColor: theme.text,
      }}
    />
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    width: "100%",
    borderBottomWidth: 0.5,
    borderBottomColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
});

export default function DetectionSubLayout() {
  return (
    <HideOnScrollProvider>
      <DetectionStackInner />
    </HideOnScrollProvider>
  );
}

