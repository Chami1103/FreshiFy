import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Image,
  Pressable,
  FlatList,
} from "react-native";
import Animated from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";

import { Palettes as Colors } from "@/constants/Colors";
import { useColorScheme } from "@/components/useColorScheme";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";
import { useRouter } from "expo-router";
import { BLOGS_API, NOTIFY_BACKEND } from "@/constants/config";

type Blog = {
  _id: string;
  title: string;
  content: string;
  category?: string;
  author?: string;
  readTime?: string;
  tags?: string[];
  image?: string;
  createdAt?: string;
};

const HEADER_GRADIENT = ["#60A5FA", "#2563EB"] as const;

export default function BlogListScreen() {
  const colorScheme = useColorScheme();
  const theme = colorScheme === "dark" ? Colors.dark : Colors.light;
  const { onScroll } = useHideOnScroll(); // from Reanimated hook (OK for Animated.FlatList)
  const router = useRouter();

  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const res = await fetch(BLOGS_API, { signal: ctrl.signal });
        if (!res.ok) throw new Error(`Server returned ${res.status}`);
        const data = await res.json();
        const list: Blog[] = Array.isArray(data) ? data : data?.items || [];
        setBlogs(list);
      } catch (e: any) {
        if (e?.name !== "AbortError") setErr(e?.message || "Failed to load blogs");
      } finally {
        setLoading(false);
      }
    })();
    return () => ctrl.abort();
  }, []);

  const resolveImage = (img?: string | null) => {
    if (!img) return null;
    try {
      return new URL(img, NOTIFY_BACKEND).toString();
    } catch {
      return img;
    }
  };

  const renderItem = ({ item }: { item: Blog }) => {
    const imageUri = resolveImage(item.image);
    const text = item.content || "";
    const snippet = text.length > 120 ? `${text.slice(0, 120)}…` : text;

    return (
      <Pressable
        onPress={() => router.push(`/blog/${item._id}`)}
        style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
      >
        {imageUri ? <Image source={{ uri: imageUri }} style={styles.thumb} /> : null}
        <View style={styles.cardBody}>
          {!!item.category && <Text style={styles.category}>{item.category}</Text>}
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={[styles.snippet, { color: theme.subtext }]} numberOfLines={3}>
            {snippet}
          </Text>
          <Text style={[styles.meta, { color: theme.subtext }]}>
            {(item.author || "Unknown")} • {(item.readTime || "—")}
          </Text>
        </View>
      </Pressable>
    );
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.tint} />
        <Text style={{ marginTop: 10, color: theme.subtext }}>Loading blogs…</Text>
      </View>
    );
  }

  if (err) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background, padding: 16 }]}>
        <Text style={{ color: "#ef4444", fontWeight: "600", textAlign: "center" }}>
          {err}
        </Text>
      </View>
    );
  }

  // Use an Animated.FlatList so Reanimated's onScroll runs on the UI thread
  const AnimatedFlatList = Animated.FlatList as unknown as typeof FlatList<Blog>;

  return (
    <AnimatedFlatList
      style={{ flex: 1, backgroundColor: theme.background }}
      data={blogs}
      keyExtractor={(it) => it._id}
      renderItem={renderItem}
      onScroll={onScroll}
      scrollEventThrottle={16}
      contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: 24 }}
      ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
      ListHeaderComponent={
        <LinearGradient colors={HEADER_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.header}>
          <Text style={styles.headerText}>📰 Freshify Blog</Text>
        </LinearGradient>
      }
      ListEmptyComponent={
        <View style={[styles.center, { padding: 24 }]}>
          <Text style={{ color: theme.subtext }}>No posts yet.</Text>
        </View>
      }
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: {
    padding: 20,
    alignItems: "center",
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    marginBottom: 12,
  },
  headerText: { fontSize: 24, fontWeight: "900", color: "#fff" },
  card: { borderRadius: 14, overflow: "hidden", borderWidth: 1 },
  thumb: { width: "100%", height: 160, resizeMode: "cover" },
  cardBody: { padding: 12 },
  category: { color: "#16A34A", fontWeight: "700", marginBottom: 4 },
  title: { fontSize: 18, fontWeight: "800", marginBottom: 6 },
  snippet: { fontSize: 14, marginBottom: 8 },
  meta: { fontSize: 12 },
});

