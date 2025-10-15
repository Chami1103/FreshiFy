// app/blog/[id].tsx
import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator, Image } from "react-native";
import Animated from "react-native-reanimated";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Palettes as Colors } from "@/constants/Colors";
import { useColorScheme } from "@/components/useColorScheme";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";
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

export default function BlogDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = colorScheme === "light" ? Colors.dark : Colors.light;
  const { onScroll } = useHideOnScroll();

  const [post, setPost] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const ctrl = new AbortController();
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const res = await fetch(`${BLOGS_API}/${id}`, { signal: ctrl.signal });
        if (res.status === 404) throw new Error("Post not found");
        if (!res.ok) throw new Error(`Server returned ${res.status}`);
        const data = await res.json();
        setPost(data || null);
      } catch (e: any) {
        if (e?.name !== "AbortError") setErr(e?.message || "Failed to load post");
      } finally {
        setLoading(false);
      }
    })();
    return () => ctrl.abort();
  }, [id]);

  const imageUri = useMemo(() => {
    try {
      return post?.image ? new URL(post.image, NOTIFY_BACKEND).toString() : null;
    } catch {
      return post?.image || null;
    }
  }, [post?.image]);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.tint} />
        <Text style={{ marginTop: 8, color: theme.subtext }}>Loading…</Text>
      </View>
    );
  }

  if (err || !post) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background, padding: 16 }]}>
        <Text style={{ color: "#ef4444", fontWeight: "600", textAlign: "center" }}>
          {err || "Not found"}
        </Text>
        <Text
          onPress={() => router.back()}
          style={{ marginTop: 12, color: theme.tint, fontWeight: "700" }}
        >
          ‹ Back
        </Text>
      </View>
    );
  }

  const created = post.createdAt ? new Date(post.createdAt) : null;

  return (
    <Animated.ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{ paddingBottom: 24 }}
      onScroll={onScroll}
      scrollEventThrottle={16}
    >
      {imageUri ? <Image source={{ uri: imageUri }} style={styles.hero} /> : null}

      <View style={{ padding: 16 }}>
        {!!post.category && <Text style={styles.category}>{post.category}</Text>}
        <Text style={[styles.title, { color: theme.text }]}>{post.title}</Text>

        <Text style={[styles.meta, { color: theme.subtext }]}>
          {(post.author || "Unknown")} • {(post.readTime || "—")}
          {created ? ` • ${created.toLocaleDateString()} ${created.toLocaleTimeString()}` : ""}
        </Text>

        {!!(post.tags && post.tags.length) && (
          <View style={styles.tagsRow}>
            {post.tags.map((t) => (
              <View key={t} style={styles.tagChip}>
                <Text style={styles.tagText}>#{t}</Text>
              </View>
            ))}
          </View>
        )}

        <Text style={[styles.content, { color: theme.text }]}>{post.content}</Text>
      </View>
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  hero: { width: "100%", height: 220, resizeMode: "cover" },
  category: { color: "#16A34A", fontWeight: "800", marginBottom: 6 },
  title: { fontSize: 22, fontWeight: "900", marginBottom: 8 },
  meta: { fontSize: 12, marginBottom: 12 },
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  tagChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: "#EEF2FF" },
  tagText: { fontSize: 12, fontWeight: "700", color: "#3730A3" },
  content: { fontSize: 16, lineHeight: 24 },
});
