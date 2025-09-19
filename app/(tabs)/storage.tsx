import { useState } from "react";
import { View, Text, StyleSheet, FlatList } from "react-native";

export default function StorageScreen() {
  const [items] = useState([
    { id: "1", food: "Apple", location: "Fridge", daysLeft: 3 },
    { id: "2", food: "Carrot", location: "Counter", daysLeft: 5 },
    { id: "3", food: "Chicken Curry", location: "Freezer", daysLeft: 10 },
  ]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📦 Storage</Text>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.food}>{item.food}</Text>
            <Text style={styles.detail}>
              Location: {item.location} | Days Left: {item.daysLeft}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f8fafc" },
  title: { fontSize: 24, fontWeight: "800", marginBottom: 20 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 3,
  },
  food: { fontSize: 18, fontWeight: "700", marginBottom: 4 },
  detail: { fontSize: 14, color: "#475569" },
});
