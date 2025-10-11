// components/HeaderLogo.tsx
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Platform,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import MaskedView from "@react-native-masked-view/masked-view";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";

import { Palettes as Colors } from "@/constants/Colors";
import { useColorScheme } from "@/components/useColorScheme";

type HeaderLogoProps = {
  /** Base text size; header icon scales from this. Default: 22 */
  size?: number;
  /** Show/Hide leaf icon. Default: true */
  showIcon?: boolean;
};

export default function HeaderLogo({ size = 22, showIcon = true }: HeaderLogoProps) {
  const colorScheme = useColorScheme();
  const theme = Colors.default;
  const router = useRouter();

  // ✅ tuple for type safety
  const gradientColors =
    colorScheme === "dark"
      ? (["#34D399", "#6EE7B7"] as const)
      : (["#10B981", "lightgreen"] as const);

  const LogoText = (
    <Text
      style={[styles.logoText, { fontSize: size, lineHeight: size * 1.15 }]}
      accessibilityRole="header"
      accessibilityLabel="FreshiFy"
    >
      FreshiFy
    </Text>
  );

  // ✅ Handle navigation when logo is tapped
  const handleLogoPress = () => {
    router.push("/(tabs)/Home");
  };

  return (
    <TouchableOpacity
      onPress={handleLogoPress}
      activeOpacity={0.7}
      style={styles.touchableArea}
    >
      <View style={styles.logoContainer}>
        {showIcon && (
          <Ionicons
            name="leaf"
            size={Math.round(size * 1.18)}
            color={theme.tint}
            style={{ marginRight: 6 }}
          />
        )}

        {Platform.OS === "web" ? (
          // Web fallback
          <Text
            style={[
              styles.logoText,
              { fontSize: size, color: theme.tint, lineHeight: size * 1.15 },
            ]}
          >
            FreshiFy
          </Text>
        ) : (
          <MaskedView maskElement={LogoText}>
            <LinearGradient
              colors={gradientColors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              {/* Invisible text defines gradient bounds */}
              <Text
                style={[
                  styles.logoText,
                  { fontSize: size, opacity: 0, lineHeight: size * 1.15 },
                ]}
              >
                FreshiFy
              </Text>
            </LinearGradient>
          </MaskedView>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  touchableArea: {
    marginLeft: 10,
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoText: {
    fontWeight: "900",
    letterSpacing: 0.5,
  },
});
