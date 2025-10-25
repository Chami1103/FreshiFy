// components/AnimatedTabIcon.tsx
import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";

type Props = {
  name: React.ComponentProps<typeof Ionicons>["name"];
  focused: boolean;
  label?: string;
  size?: number;
};

export default function AnimatedTabIcon({ name, focused, label, size = 22 }: Props) {
  const { theme } = useTheme();

  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.7);

  useEffect(() => {
    scale.value = focused ? withSpring(1.2) : withTiming(1, { duration: 150 });
    opacity.value = withTiming(focused ? 1 : 0.6, { duration: 200 });
  }, [focused]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <View style={styles.wrap}>
      <Animated.View style={iconStyle}>
        <Ionicons
          name={name}
          size={size}
          color={focused ? theme.tint : theme.subtext}
        />
      </Animated.View>

      {label ? (
        <Text
          style={[
            styles.label,
            { color: focused ? theme.tint : theme.subtext },
          ]}
        >
          {label}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    marginTop: 1,
    minHeight: 14,
  },
});
