//E:\Freshify\FreshiFy_Mobile_App_frontend\app\detection\HeaderButtons.tsx
import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AntDesign from "@expo/vector-icons/AntDesign";
import { useRouter } from "expo-router";
import { Palettes as Colors } from "@/constants/Colors";
import { useColorScheme } from "@/components/useColorScheme";

export default function HeaderButtons() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = Colors.default;

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.push("/detection/analytics")}>
        <AntDesign name="line-chart" size={24} color={theme.text} />
      </TouchableOpacity>
      <TouchableOpacity onPress={() => router.push("/detection/calender")}>
        <Ionicons name="calendar-outline" size={24} color={theme.text} />
      </TouchableOpacity>
      <TouchableOpacity onPress={() => router.push("/detection/calculator")}>
        <Ionicons name="time-outline" size={24} color={theme.text} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: "row", alignItems: "center", gap: 25, marginRight: 18 },
});
