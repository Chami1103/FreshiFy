import { View, Text, StyleSheet, FlatList } from "react-native";

export default function RecipesScreen() {
  const recipes = [
    { id: "1", name: "🍎 Apple Salad", ingredients: ["Apple", "Carrot", "Lemon"] },
    { id: "2", name: "🥕 Carrot Soup", ingredients: ["Carrot", "Onion", "Salt"] },
    { id: "3", name: "🍗 Chicken Curry", ingredients: ["Chicken", "Coconut Milk", "Spices"] },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🍲 Recipes</Text>
      <FlatList
        data={recipes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.recipe}>{item.name}</Text>
            <Text style={styles.detail}>Ingredients: {item.ingredients.join(", ")}</Text>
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
  recipe: { fontSize: 18, fontWeight: "700", marginBottom: 4 },
  detail: { fontSize: 14, color: "#475569" },
});
