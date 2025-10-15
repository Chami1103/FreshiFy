import React, { useRef } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Animated } from "react-native";
import { useRouter } from "expo-router";
import HeaderLogo from "@/components/HeaderLogo";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";
export default function NotFoundScreen() {
  const router = useRouter();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    // ✅ Bounce animation
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.2,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      router.replace("/Home");
    });
  };

  return (
    <View style={styles.container}>
      {/* ✅ Animated Logo */}
      <Animated.View style={[styles.logoWrapper, { transform: [{ scale: scaleAnim }] }]}>
        <TouchableOpacity activeOpacity={0.8} onPress={handlePress}>
          <HeaderLogo />
        </TouchableOpacity>
      </Animated.View>

      {/* ✅ Error Text */}
      <Text style={styles.title}>Oops! Page Not Found 🌿</Text>
      <Text style={styles.subtitle}>
        It seems you took a wrong turn.{"\n"}
        Tap the <Text style={styles.highlight}>leaf icon</Text> above to return home.
      </Text>

      {/* ✅ Fallback button */}
      <TouchableOpacity style={styles.button} onPress={() => router.replace("/Home")}>
        <Text style={styles.buttonText}>Go to Home</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F0FDF4",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  logoWrapper: {
    marginBottom: 30,
  },
  title: {
    fontSize: 26,
    fontWeight: "900",
    textAlign: "center",
    color: "#065F46",
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    color: "#047857",
    marginBottom: 30,
    lineHeight: 24,
  },
  highlight: {
    fontWeight: "bold",
    color: "#059669",
  },
  button: {
    backgroundColor: "#10B981",
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 25,
    elevation: 3,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});

