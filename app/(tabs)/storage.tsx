import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import Animated, { useAnimatedStyle, withTiming } from "react-native-reanimated";

import { Palettes as Colors } from "@/constants/Colors";
import { useColorScheme } from "@/components/useColorScheme";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";

const storedFoods = [
  { id: "1", name: "Apples", daysLeft: 5, status: "Fresh" },
  { id: "2", name: "Carrots", daysLeft: 2, status: "Spoiled" },
  { id: "3", name: "Bananas", daysLeft: 3, status: "Fresh" },
  { id: "4", name: "Broccoli", daysLeft: 1, status: "Spoiled" },
  { id: "5", name: "Tomatoes", daysLeft: 4, status: "Fresh" },
];

export default function StorageScreen() {
  const colorScheme = useColorScheme();
  const theme = colorScheme === "dark" ? Colors.dark : Colors.light;
  const { onScroll, showHeader } = useHideOnScroll();

  // Header fade animation
  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(showHeader.value ? 1 : 0, { duration: 250 }),
    transform: [{ translateY: withTiming(showHeader.value ? 0 : -80, { duration: 250 }) }],
  }));

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Animated Gradient Header */}
      <Animated.View style={[styles.headerWrapper, headerAnimatedStyle]}>
        <LinearGradient
          colors={["#60A5FA", "#2563EB"]}
          style={styles.headerGradient}
        >
          <Text style={styles.headerText}>📦 Food Storage</Text>
        </LinearGradient>
      </Animated.View>

      <Animated.ScrollView
        contentContainerStyle={{ padding: 20 }}
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        {storedFoods.map((item) => (
          <BlurView
            key={item.id}
            intensity={80}
            tint={colorScheme === "dark" ? "dark" : "light"}
            style={[
              styles.itemCard,
              item.status === "Fresh" ? styles.fresh : styles.spoiled,
            ]}
          >
            <Text style={styles.itemName}>{item.name}</Text>
            <Text style={styles.itemInfo}>
              {item.daysLeft} days left • {item.status}
            </Text>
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

  itemCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  fresh: { borderLeftWidth: 4, borderLeftColor: "#10B981" },
  spoiled: { borderLeftWidth: 4, borderLeftColor: "#EF4444" },
  itemName: { fontSize: 18, fontWeight: "700", color: "#1E3A8A" },
  itemInfo: { fontSize: 14, color: "#475569" },
});

