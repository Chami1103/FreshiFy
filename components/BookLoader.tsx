// components/BookLoader.tsx
import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated, Easing } from "react-native";

type BookLoaderProps = {
  size?: number;        // width of the book (default 200)
  showText?: boolean;   // show "Loading" text
};

const BookLoader: React.FC<BookLoaderProps> = ({ size = 200, showText = true }) => {
  // We simulate 5 “pages” flipping using rotateY animation with perspective.
  const pages = new Array(5).fill(0).map(() => useRef(new Animated.Value(0)).current);

  useEffect(() => {
    const loops = pages.map((val, idx) => {
      // Each page loops a flip with a small stagger using keyframes.
      return Animated.loop(
        Animated.sequence([
          Animated.timing(val, {
            toValue: 1,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
            delay: idx * 180, // stagger so they flip one after another
          }),
          Animated.timing(val, {
            toValue: 0,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      );
    });

    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, []);

  const bookWidth = size;
  const bookHeight = Math.round(size * 0.7);
  const pageWidth = Math.round(bookWidth * 0.45);
  const pageHeight = Math.round(bookHeight * 0.85);

  return (
    <View style={[styles.wrapper, { width: bookWidth, height: bookHeight + 30 }]}>
      {/* soft drop shadows */}
      <View style={[styles.shadow, { width: bookWidth * 0.6, bottom: 8, left: 4, transform: [{ rotate: "-6deg" }] }]} />
      <View style={[styles.shadow, { width: bookWidth * 0.6, bottom: 8, right: 4, transform: [{ rotate: "6deg" }] }]} />

      {/* book body */}
      <View style={[styles.book, { width: bookWidth, height: bookHeight }]}>
        {/* pages */}
        {pages.map((val, i) => {
          const rotateY = val.interpolate({
            inputRange: [0, 1],
            outputRange: ["180deg", "0deg"],
          });
          const opacity = val.interpolate({
            inputRange: [0, 0.2, 0.35, 1],
            outputRange: [0, 1, 0, 0],
          });
          const bg = i === 0 || i === pages.length - 1 ? "#ffffff88" : "#ffffffb0";
          return (
            <Animated.View
              key={i}
              style={[
                styles.page,
                {
                  width: pageWidth,
                  height: pageHeight,
                  backgroundColor: bg,
                  transform: [{ perspective: 600 }, { rotateY }],
                  opacity,
                  left: 10,
                  top: 10,
                },
              ]}
            />
          );
        })}
      </View>

      {showText && <Text style={styles.text}>Loading</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    justifyContent: "flex-start",
  },
  book: {
    borderRadius: 12,
    backgroundColor: "#336dff",
    overflow: "hidden",
  },
  page: {
    position: "absolute",
    borderRadius: 8,
  },
  shadow: {
    position: "absolute",
    top: "80%",
    height: 12,
    backgroundColor: "rgba(39, 94, 254, 0.28)",
    borderRadius: 12,
  },
  text: {
    marginTop: 12,
    color: "#6C7486",
    fontWeight: "600",
  },
});

export default BookLoader;

