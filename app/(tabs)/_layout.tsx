// app/(tabs)/_layout.tsx
import React, { useEffect } from "react";
import { View } from "react-native";
import { Tabs, useNavigation } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Animated, { interpolate, Extrapolate, useAnimatedStyle } from "react-native-reanimated";

import HeaderLogo from "@/components/HeaderLogo";
import HeaderButtons from "@/app/detection/HeaderButtons";
import { Palettes } from "@/constants/Colors";
import { useColorScheme } from "@/components/useColorScheme";
import { HideOnScrollProvider, useHideOnScroll } from "@/hooks/useHideOnScroll";

function TabsInner() {
  const colorScheme = useColorScheme();
  const theme = colorScheme && Palettes[colorScheme] ? Palettes[colorScheme] : Palettes.default;
  const navigation = useNavigation();
  const { scrollY } = useHideOnScroll();

  const headerFade = useAnimatedStyle(() => {
    const opacity = interpolate(scrollY.value, [0, 120], [1, 0], Extrapolate.CLAMP);
    return { opacity };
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
        headerStyle: { backgroundColor: theme.card },
        tabBarActiveTintColor: theme.tint,
        tabBarInactiveTintColor: theme.subtext,
        tabBarStyle: { backgroundColor: theme.card, height: 60 },
        headerLeft: () => (
          <Animated.View style={headerFade}>
            <HeaderLogo />
          </Animated.View>
        ),
      }}
    >
      <Tabs.Screen
        name="Home"
        options={{
          tabBarIcon: ({ color }) => <Ionicons name="home" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="Detection"
        options={{
          tabBarIcon: ({ color }) => <Ionicons name="search" size={22} color={color} />,
          headerRight: () => (
            <Animated.View style={headerFade}>
              <HeaderButtons />
            </Animated.View>
          ),
        }}
      />
      <Tabs.Screen
        name="Recipes"
        options={{
          tabBarIcon: ({ color }) => <Ionicons name="book" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="Storage"
        options={{
          tabBarIcon: ({ color }) => <Ionicons name="archive" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="Notifications"
        options={{
          tabBarIcon: ({ color }) => <Ionicons name="notifications" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="Blog"
        options={{
          tabBarIcon: ({ color }) => <Ionicons name="newspaper-outline" size={22} color={color} />,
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
