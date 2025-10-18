import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import Animated, {
  useAnimatedStyle,
  interpolate,
  Extrapolate,
  withTiming,
} from "react-native-reanimated";
import { useColorScheme } from "@/components/useColorScheme";
import Colors from "@/constants/Colors";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";

// ------- Mock Recipe Data -------
const dummyRecipes = [
  {
    id: "1",
    title: "🍎 Apple Salad",
    description: "Fresh and healthy fruit mix",
    image: "https://images.unsplash.com/photo-1604908177522-f47dfcfb8c83",
    mood: "healthy",
    ingredients: ["Apples", "Lettuce", "Honey", "Lemon Juice"],
    steps: ["Chop apples", "Mix with lettuce", "Add honey", "Serve chilled"],
    prepTime: 10,
    cookTime: 0,
  },
  {
    id: "2",
    title: "🥕 Carrot Soup",
    description: "Warm & creamy veggie soup",
    image: "https://images.unsplash.com/photo-1604908812888-b7a8ec1a6e9f",
    mood: "comfort",
    ingredients: ["Carrots", "Butter", "Salt", "Cream"],
    steps: ["Boil carrots", "Blend smooth", "Add butter & cream", "Serve hot"],
    prepTime: 15,
    cookTime: 20,
  },
  {
    id: "3",
    title: "🍌 Banana Smoothie",
    description: "Creamy banana delight",
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31b",
    mood: "quick",
    ingredients: ["Bananas", "Milk", "Sugar", "Ice Cubes"],
    steps: ["Blend all ingredients", "Serve cold"],
    prepTime: 5,
    cookTime: 0,
  },
];

// ------- Recipe Card -------
function RecipeCard({ recipe, onSelect }: any) {
  return (
    <TouchableOpacity onPress={onSelect} style={styles.card}>
      <Image source={{ uri: recipe.image }} style={styles.cardImage} />
      <View style={styles.cardOverlay} />
      <View style={styles.cardTextContainer}>
        <Text style={styles.cardTitle}>{recipe.title}</Text>
        <Text style={styles.cardDesc}>{recipe.description}</Text>
      </View>
    </TouchableOpacity>
  );
}

// ------- Recipe Detail -------
function RecipeDetail({ recipe, onBack }: any) {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "light"];

  return (
    <Animated.ScrollView
      style={[styles.detailContainer, { backgroundColor: theme.background }]}
    >
      <TouchableOpacity onPress={onBack}>
        <Text style={[styles.backBtn, { color: theme.tint }]}>← Back</Text>
      </TouchableOpacity>

      <Image source={{ uri: recipe.image }} style={styles.detailImage} />
      <Text style={[styles.detailTitle, { color: theme.text }]}>{recipe.title}</Text>

      <Text style={[styles.sectionTitle, { color: theme.tint }]}>🧂 Ingredients</Text>
      {recipe.ingredients.map((ing: string, idx: number) => (
        <Text key={idx} style={[styles.detailText, { color: theme.subtext }]}>
          • {ing}
        </Text>
      ))}

      <Text style={[styles.sectionTitle, { color: theme.tint }]}>👨‍🍳 Method</Text>
      {recipe.steps.map((st: string, idx: number) => (
        <Text key={idx} style={[styles.detailText, { color: theme.subtext }]}>
          {idx + 1}. {st}
        </Text>
      ))}

      <Text style={[styles.sectionTitle, { color: theme.tint }]}>🕒 Preparation Time</Text>
      <Text style={[styles.detailText, { color: theme.subtext }]}>
        Prep Time: {recipe.prepTime} min | Cook Time: {recipe.cookTime} min
      </Text>
    </Animated.ScrollView>
  );
}

// ------- Main Recipes Screen -------
export default function RecipesScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "light"];
  const { onScroll, scrollY } = useHideOnScroll();
  const [selected, setSelected] = useState<any>(null);
  const [search, setSearch] = useState("");

  // Smooth fade + slide animation for header
  const headerAnimatedStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      scrollY.value,
      [0, 100],
      [0, -70],
      Extrapolate.CLAMP
    );
    const opacity = interpolate(scrollY.value, [0, 80], [1, 0], Extrapolate.CLAMP);

    return {
      transform: [{ translateY: withTiming(translateY, { duration: 250 }) }],
      opacity: withTiming(opacity, { duration: 250 }),
    };
  });

  if (selected) {
    return <RecipeDetail recipe={selected} onBack={() => setSelected(null)} />;
  }

  const filtered = dummyRecipes.filter((r) =>
    r.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Animated Header */}
      <Animated.View style={[styles.headerWrapper, headerAnimatedStyle]}>
        <LinearGradient colors={["#FDE68A", "#F59E0B"]} style={styles.headerGradient}>
          <Text style={styles.headerText}>🍲 Smart Recipes</Text>
        </LinearGradient>
      </Animated.View>

      {/* Smooth-scrolling content */}
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ padding: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Search */}
        <TextInput
          placeholder="Search recipes..."
          placeholderTextColor={theme.subtext}
          value={search}
          onChangeText={setSearch}
          style={[
            styles.searchBox,
            { backgroundColor: theme.card, color: theme.text, borderColor: theme.border },
          ]}
        />

        {/* Recipe Cards */}
        {filtered.map((r) => (
          <BlurView
            key={r.id}
            intensity={80}
            tint={colorScheme === "dark" ? "dark" : "light"}
            style={styles.blurCard}
          >
            <RecipeCard recipe={r} onSelect={() => setSelected(r)} />
          </BlurView>
        ))}

        {filtered.length === 0 && (
          <Text style={[styles.noResults, { color: theme.subtext }]}>No recipes found.</Text>
        )}
      </Animated.ScrollView>
    </View>
  );
}

// ------- Styles -------
const styles = StyleSheet.create({
  container: { flex: 1 },
  headerWrapper: { paddingHorizontal: 16, marginTop: 12, marginBottom: 8 },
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
  searchBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
    fontSize: 16,
  },
  card: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: "hidden",
    elevation: 2,
  },
  cardImage: { width: "100%", height: 160 },
  cardOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.25)",
  },
  cardTextContainer: { position: "absolute", bottom: 10, left: 10 },
  cardTitle: { color: "#fff", fontSize: 18, fontWeight: "800" },
  cardDesc: { color: "#f0f0f0", fontSize: 13 },
  blurCard: { borderRadius: 20, overflow: "hidden", marginBottom: 20 },
  noResults: { textAlign: "center", marginTop: 40 },
  detailContainer: { flex: 1, padding: 16 },
  detailImage: {
    width: "100%",
    height: 200,
    borderRadius: 16,
    marginBottom: 16,
  },
  detailTitle: { fontSize: 26, fontWeight: "900", marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: "800", marginTop: 16, marginBottom: 8 },
  detailText: { fontSize: 15, marginVertical: 3 },
  backBtn: { fontSize: 16, fontWeight: "600", marginBottom: 8 },
});
