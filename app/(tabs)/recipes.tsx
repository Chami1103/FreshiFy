import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import Animated, { useAnimatedStyle, withTiming } from "react-native-reanimated";

import Colors from "@/constants/Colors";
import { useColorScheme } from "@/components/useColorScheme";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";

const dummyRecipes = [
  { id: "1", title: "🍎 Apple Salad", description: "Fresh and healthy fruit mix" },
  { id: "2", title: "🥕 Carrot Soup", description: "Warm & healthy veggie soup" },
  { id: "3", title: "🍌 Banana Smoothie", description: "Creamy banana delight" },
  { id: "4", title: "🍇 Grape Parfait", description: "Sweet layered dessert" },
  { id: "5", title: "🥦 Broccoli Stir-Fry", description: "Green & crispy goodness" },
  { id: "6", title: "🍎 Apple Salad", description: "Fresh and healthy fruit mix" },
  { id: "7", title: "🥕 Carrot Soup", description: "Warm & healthy veggie soup" },
  { id: "8", title: "🍌 Banana Smoothie", description: "Creamy banana delight" },
  { id: "9", title: "🍇 Grape Parfait", description: "Sweet layered dessert" },
  { id: "10", title: "🥦 Broccoli Stir-Fry", description: "Green & crispy goodness" },
];

export default function RecipesScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "light"];
  const { onScroll, showHeader } = useHideOnScroll();

  // Fade + slide header animation
  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(showHeader.value ? 1 : 0, { duration: 250 }),
    transform: [{ translateY: withTiming(showHeader.value ? 0 : -80, { duration: 250 }) }],
  }));

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Animated Header */}
      <Animated.View style={[styles.headerWrapper, headerAnimatedStyle]}>
        <LinearGradient
          colors={["#FDE68A", "#F59E0B"]}
          style={styles.headerGradient}
        >
          <Text style={styles.headerText}>🍲 Smart Recipes</Text>
        </LinearGradient>
      </Animated.View>

      <Animated.ScrollView
        contentContainerStyle={{ padding: 20 }}
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        {dummyRecipes.map((item) => (
          <BlurView
            key={item.id}
            intensity={80}
            tint={colorScheme === "dark" ? "dark" : "light"}
            style={styles.recipeCard}
          >
            <Text style={styles.recipeTitle}>{item.title}</Text>
            <Text style={styles.recipeDesc}>{item.description}</Text>
          </BlurView>
        ))}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  headerWrapper: {
    paddingHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
  },
  headerGradient: {
    padding: 20,
    alignItems: "center",
    borderRadius: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  headerText: { fontSize: 24, fontWeight: "900", color: "#fff" },

  recipeCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  recipeTitle: { fontSize: 18, fontWeight: "700", color: "#7C2D12" },
  recipeDesc: { fontSize: 14, color: "#78350F" },
});

