// app/(tabs)/_layout.tsx
import React, { useEffect } from "react";
import { View } from "react-native";
import { Tabs, useNavigation } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  interpolate,
  Extrapolate,
  useAnimatedStyle,
} from "react-native-reanimated";

import HeaderLogo from "@/components/HeaderLogo";
import HeaderButtons from "@/app/detection/HeaderButtons";
import { Palettes } from "@/constants/Colors";
import { useColorScheme } from "@/components/useColorScheme";
import {
  HideOnScrollProvider,
  useHideOnScroll,
} from "@/hooks/useHideOnScroll";

function TabsInner() {
  const colorScheme = useColorScheme();
  const theme =
    colorScheme && Palettes[colorScheme]
      ? Palettes[colorScheme]
      : Palettes.dark;
  const navigation = useNavigation();
  const { scrollY } = useHideOnScroll();

  // ✅ Animate entire header fade
  const headerAnimatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(scrollY.value, [0, 120], [1, 0], Extrapolate.CLAMP);
    const translateY = interpolate(scrollY.value, [0, 120], [0, -40], Extrapolate.CLAMP);
    return { opacity, transform: [{ translateY }] };
  });

  useEffect(() => {
    navigation.setOptions({
      headerStyle: { backgroundColor: theme.card },
      headerTintColor: theme.text,
    });
  }, [navigation, theme]);

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerTitle: "",
        headerTintColor: theme.text,
        tabBarActiveTintColor: theme.tint,
        tabBarInactiveTintColor: theme.subtext,
        tabBarStyle: { backgroundColor: theme.card, height: 60 },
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
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          tabBarIcon: ({ color }) => (
            <Ionicons name="home" size={22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="detection"
        options={{
          tabBarIcon: ({ color }) => (
            <Ionicons name="search" size={22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="recipes"
        options={{
          tabBarIcon: ({ color }) => (
            <Ionicons name="book" size={22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="storage"
        options={{
          tabBarIcon: ({ color }) => (
            <Ionicons name="archive" size={22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          tabBarIcon: ({ color }) => (
            <Ionicons name="notifications" size={22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="blog"
        options={{
          tabBarIcon: ({ color }) => (
            <Ionicons name="newspaper-outline" size={22} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

export default function TabLayout() {
  return (
    <HideOnScrollProvider>
      <View style={{ flex: 1 }}>
        <TabsInner />
      </View>
    </HideOnScrollProvider>
  );
}
