//E:\Freshify\FreshiFy_Mobile_App_frontend\components\AnimatedTabIcon.tsx
import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";

import Colors from "../constants/Colors";
import { useColorScheme } from "../components/useColorScheme";

type Props = {
  name: React.ComponentProps<typeof Ionicons>["name"];
  focused: boolean;
  label?: string;
  size?: number;
};

export default function AnimatedTabIcon({ name, focused, label, size = 22 }: Props) {
  const colorScheme = useColorScheme();
  const theme = Colors.default;

  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.7);

  useEffect(() => {
    scale.value = withTiming(focused ? 1.15 : 1, { duration: 180 });
    opacity.value = withTiming(focused ? 1 : 0.6, { duration: 180 });
  }, [focused]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <View style={styles.wrap}>
      <Animated.View style={iconStyle}>
        <Ionicons name={name} size={size} color={focused ? theme.tint : theme.subtext} />
      </Animated.View>
      {label ? (
        <Text style={[styles.label, { color: focused ? theme.tint : theme.subtext }]}>{label}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", justifyContent: "center" },
  label: { fontSize: 11, marginTop: 2, fontWeight: "700" },
});
