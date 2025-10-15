// app/welcome.tsx
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  StatusBar,
  Platform,
  PanResponder,
} from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";

const { width, height } = Dimensions.get("window");

const IMAGES = [
  require("../assets/images/image1.jpeg"),
  require("../assets/images/image2.jpeg"),
  require("../assets/images/image3.jpeg"),
  require("../assets/images/image4.png"),
  require("../assets/images/image5.png"),
];

export default function WelcomeScreen() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Autoplay fade animation
  const startAutoplay = () => {
    intervalRef.current = setInterval(() => {
      goToNext();
    }, 2000);
  };

  const stopAutoplay = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const goToNext = () => {
    const nextIndex = (currentIndex + 1) % IMAGES.length;
    animateFade(nextIndex);
  };

  const goToPrev = () => {
    const prevIndex = (currentIndex - 1 + IMAGES.length) % IMAGES.length;
    animateFade(prevIndex);
  };

  const animateFade = (newIndex: number) => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setCurrentIndex(newIndex);
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    });
  };

  useEffect(() => {
    startAutoplay();
    return () => stopAutoplay();
  }, [currentIndex]);

  // Pulse button animation
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.1, duration: 800, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // Swipe gesture handling
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => Math.abs(gestureState.dx) > 20,
      onPanResponderRelease: (_, gestureState) => {
        stopAutoplay();
        if (gestureState.dx > 50) goToPrev();
        else if (gestureState.dx < -50) goToNext();
        startAutoplay();
      },
    })
  ).current;

  const handleGetStarted = () => {
    stopAutoplay();
    router.replace("/(tabs)/Home");
  };

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      <StatusBar hidden />

      <Animated.Image
        source={IMAGES[currentIndex]}
        style={[styles.image, { opacity: fadeAnim }]}
        resizeMode="cover"
      />

      {Platform.OS !== "web" ? (
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.6)", "rgba(0,0,0,0.9)"]}
          style={StyleSheet.absoluteFillObject}
        />
      ) : (
        <View style={[StyleSheet.absoluteFillObject, { backgroundColor: "rgba(0,0,0,0.6)" }]} />
      )}

      {/* Dots */}
      <View style={styles.dotsContainer}>
        {IMAGES.map((_, idx) => (
          <View
            key={idx}
            style={[styles.dot, { opacity: currentIndex === idx ? 1 : 0.3 }]}
          />
        ))}
      </View>

      <View style={styles.buttonContainer}>
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleGetStarted}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={["#6366f1", "#8b5cf6"]}
              style={styles.gradientButton}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.primaryButtonText}>Get Started</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  image: { width, height, position: "absolute", top: 0, left: 0 },

  dotsContainer: {
    position: "absolute",
    bottom: 140,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#fff",
    marginHorizontal: 4,
  },

  buttonContainer: {
    position: "absolute",
    bottom: 80,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  primaryButton: { borderRadius: 28, overflow: "hidden", elevation: 8 },
  gradientButton: {
    paddingVertical: 16,
    paddingHorizontal: 50,
    alignItems: "center",
    borderRadius: 28,
  },
  primaryButtonText: { color: "#fff", fontSize: 18, fontWeight: "700" },
});

