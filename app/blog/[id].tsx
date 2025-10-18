import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Image,
  Dimensions,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import Animated, {
  FadeIn,
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTheme } from "@/context/ThemeContext";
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
  const { theme } = useTheme();
  const { onScroll } = useHideOnScroll();

  const [post, setPost] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [related, setRelated] = useState<Blog[]>([]);

  const scrollY = useSharedValue(0);
  const handleScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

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

  // 🧩 Fetch related blogs
  useEffect(() => {
    if (!post?.category) return;
    (async () => {
      try {
        const categoryParam = encodeURIComponent(post.category ?? "");
        const res = await fetch(`${BLOGS_API}?category=${categoryParam}`);
        const data = await res.json();
        const filtered = (data || []).filter((b: Blog) => b._id !== post._id).slice(0, 3);
        setRelated(filtered);
      } catch {
        setRelated([]);
      }
    })();
  }, [post?.category]);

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
  const windowWidth = Dimensions.get("window").width;

  return (
    <Animated.ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      entering={FadeIn}
      contentContainerStyle={{ paddingBottom: 48 }}
      onScroll={handleScroll}
      scrollEventThrottle={16}
    >
      {imageUri && (
        <Animated.Image
          source={{ uri: imageUri }}
          style={[
            styles.hero,
            {
              width: windowWidth,
              height: 240,
              transform: [{ scale: scrollY.value < 0 ? 1 + -scrollY.value / 200 : 1 }],
            },
          ]}
          resizeMode="cover"
        />
      )}

      <View style={styles.body}>
        {!!post.category && (
          <Text style={[styles.category, { color: theme.statusFresh }]}>
            {post.category.toUpperCase()}
          </Text>
        )}

        <Text style={[styles.title, { color: theme.text }]}>{post.title}</Text>

        <Text style={[styles.meta, { color: theme.subtext }]}>
          {(post.author || "Unknown")} • {(post.readTime || "—")}
          {created
            ? ` • ${created.toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}`
            : ""}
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

      {/* 🌟 Recommended Reads */}
      {related.length > 0 && (
        <View style={styles.recommendSection}>
          <Text style={[styles.recommendTitle, { color: theme.text }]}>
            📚 Recommended Reads
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {related.map((item) => {
              const uri = item.image
                ? new URL(item.image, NOTIFY_BACKEND).toString()
                : null;
              return (
                <TouchableOpacity
                  key={item._id}
                  style={[styles.card, { backgroundColor: theme.card }]}
                  activeOpacity={0.9}
                  onPress={() => router.push(`/blog/${item._id}`)}
                >
                  {uri ? (
                    <Image source={{ uri: uri }} style={styles.cardImage} />
                  ) : (
                    <View style={[styles.cardImage, { backgroundColor: "#e5e7eb" }]} />
                  )}
                  <Text style={[styles.cardTitle, { color: theme.text }]} numberOfLines={2}>
                    {item.title}
                  </Text>
                  <Text style={[styles.cardMeta, { color: theme.subtext }]} numberOfLines={1}>
                    {item.readTime || "—"}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  hero: {
    width: "100%",
    height: 240,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  body: { padding: 20 },
  category: {
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
    marginBottom: 8,
    lineHeight: 30,
  },
  meta: { fontSize: 13, marginBottom: 14 },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },
  tagChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "#E0E7FF",
  },
  tagText: { fontSize: 12, fontWeight: "700", color: "#3730A3" },
  content: { fontSize: 16, lineHeight: 26, textAlign: "justify" },
  recommendSection: { paddingHorizontal: 16, marginTop: 24 },
  recommendTitle: { fontSize: 18, fontWeight: "800", marginBottom: 12 },
  card: {
    width: 200,
    borderRadius: 14,
    marginRight: 14,
    padding: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  cardImage: { width: "100%", height: 110, borderRadius: 10, marginBottom: 8 },
  cardTitle: { fontWeight: "700", fontSize: 14, marginBottom: 4 },
  cardMeta: { fontSize: 12 },
});
