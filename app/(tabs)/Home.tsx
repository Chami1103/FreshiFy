import React, { useCallback, useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  RefreshControl,
} from "react-native";
import Animated, { FadeInUp, FadeOutDown, Layout } from "react-native-reanimated";
import LottieView from "lottie-react-native";
import axios from "axios";
import { StatusBar } from "expo-status-bar";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";
import { useTheme } from "@/context/ThemeContext";
import { SENSOR_BACKEND, IMAGE_BACKEND } from "@/constants/config";

// ===== Types =====
type StatsRes = { totalScans: number; freshCount: number; spoiledCount: number };
type LastSensorRes =
  | { food?: string | null; status?: string | null; nh3?: number | null; createdAt?: string | null }
  | null;
type LastImageRes =
  | { food?: string | null; status?: string | null; createdAt?: string | null }
  | null;
type HistoryItem = {
  id?: string;
  type: "image" | "sensor";
  food?: string | null;
  status?: string | null;
  nh3?: number | null;
  createdAt?: string | null;
};

// ===== Utils =====
const fmt = (iso?: string | null) => {
  if (!iso) return "-";
  try {
    const d = new Date(iso);
    const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}`;
  } catch {
    return String(iso);
  }
};
const safeNumber = (v: any, fallback = 0) =>
  typeof v === "number" && isFinite(v) ? v : fallback;
const cap = (s?: string | null) =>
  (s && s.length ? s[0].toUpperCase() + s.slice(1).toLowerCase() : "-");

// ===== Component =====
export default function HomeTab() {
  const { theme, scheme } = useTheme();
  const { onScroll } = useHideOnScroll();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const refreshAnim = useRef<LottieView>(null);

  const [stats, setStats] = useState<StatsRes>({ totalScans: 0, freshCount: 0, spoiledCount: 0 });
  const [lastSensor, setLastSensor] = useState<LastSensorRes>(null);
  const [lastImage, setLastImage] = useState<LastImageRes>(null);
  const [scans, setScans] = useState<HistoryItem[]>([]);

  // ===== Load Data =====
  const loadOnce = useCallback(async () => {
    try {
      setLoading(true);
      const [s, ls, li, h] = await Promise.all([
        axios.get<StatsRes>(`${SENSOR_BACKEND}/dashboard/stats`).catch(() => ({
          data: { totalScans: 0, freshCount: 0, spoiledCount: 0 },
        })),
        axios.get<LastSensorRes>(`${SENSOR_BACKEND}/dashboard/last-sensor`).catch(() => ({ data: null })),
        axios.get<LastImageRes>(`${IMAGE_BACKEND}/dashboard/last-image`).catch(() => ({ data: null })),
        axios.get<HistoryItem[]>(`${SENSOR_BACKEND}/history?limit=30`).catch(() => ({ data: [] })),
      ]);

      setStats({
        totalScans: safeNumber(s.data?.totalScans, 0),
        freshCount: safeNumber(s.data?.freshCount, 0),
        spoiledCount: safeNumber(s.data?.spoiledCount, 0),
      });
      setLastSensor(ls.data ?? null);
      setLastImage(li.data ?? null);

      const list = Array.isArray(h.data)
        ? h.data.filter((it) => it.type === "sensor")
        : [];
      const normalized: HistoryItem[] = list.map((it, idx) => ({
        id: it.id || `${it.createdAt || idx}-${it.food || ""}`,
        type: "sensor",
        food: it.food ?? "General_Food",
        status: it.status ?? "-",
        nh3: typeof it.nh3 === "number" ? it.nh3 : null,
        createdAt: it.createdAt ?? null,
      }));
      setScans(normalized);
    } catch (err) {
      console.warn("Home load error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOnce();
  }, [loadOnce]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    refreshAnim.current?.play();
    await loadOnce();
    setRefreshing(false);
    refreshAnim.current?.reset();
  }, [loadOnce]);

  // ===== Sub Components =====
  const StatCard = ({ label, value, delay = 0 }: { label: string; value: number; delay?: number }) => (
    <Animated.View
      entering={FadeInUp.delay(delay)}
      layout={Layout.springify()}
      style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.border }]}
    >
      <Text style={[styles.statNumber, { color: theme.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: theme.subtext }]}>{label}</Text>
    </Animated.View>
  );

  // ===== Loading State =====
  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <StatusBar style={scheme === "dark" ? "light" : "dark"} />
        <ActivityIndicator size="large" color={theme.tint} />
        <Text style={{ marginTop: 12, color: theme.subtext }}>Loading Dashboard Data…</Text>
      </View>
    );
  }

  // ===== Render =====
  return (
    <>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />

      <FlatList
        data={scans}
        keyExtractor={(item) => item.id || `${item.createdAt}-${item.food}`}
        onScroll={onScroll}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="transparent"
            colors={["transparent"]}
          >
            <View style={styles.refreshContainer}>
              <LottieView
                ref={refreshAnim}
                source={require("@/assets/animations/refreshLeaf.json")}
                autoPlay={false}
                loop
                style={styles.refreshAnim}
              />
            </View>
          </RefreshControl>
        }
        ListHeaderComponent={
          <View style={{ padding: 16 }}>
            {/* --- Header Animation --- */}
            <View style={styles.headerAnimationWrap}>
              <LottieView
                source={require("@/assets/animations/dashboardPulse.json")}
                autoPlay
                loop
                style={styles.headerAnimation}
              />
              <Animated.Text
                entering={FadeInUp}
                style={[styles.header, { color: theme.text, position: "absolute" }]}
              >
                🏠 Freshify Dashboard
              </Animated.Text>
            </View>

            <Text style={[styles.subheader, { color: theme.subtext, textAlign: "center" }]}>
              AI-Powered Food Safety Insights
            </Text>

            {/* Stats */}
            <View style={styles.statsContainer}>
              <StatCard label="Scans" value={stats.totalScans} />
              <StatCard label="Fresh" value={stats.freshCount} delay={100} />
              <StatCard label="Spoiled" value={stats.spoiledCount} delay={200} />
            </View>

            {/* Last Sensor */}
            <Animated.View
              entering={FadeInUp.delay(300)}
              style={[styles.sectionCard, { backgroundColor: theme.card, borderColor: theme.border }]}
            >
              <Text style={[styles.sectionTitle, { color: theme.text }]}>📡 Last Sensor Scan</Text>
              {lastSensor && lastSensor.nh3 != null ? (
                <Text style={{ color: theme.text }}>
                  Food: <Text style={styles.bold}>{cap(lastSensor.food)}</Text> | Status:{" "}
                  <Text style={styles.bold}>{cap(lastSensor.status || "")}</Text> | NH₃:{" "}
                  <Text style={styles.bold}>{Number(lastSensor.nh3).toFixed(2)} ppm</Text>
                </Text>
              ) : (
                <Text style={{ color: theme.subtext }}>No sensor scans yet</Text>
              )}
            </Animated.View>

            {/* Last Image */}
            <Animated.View
              entering={FadeInUp.delay(400)}
              style={[styles.sectionCard, { backgroundColor: theme.card, borderColor: theme.border }]}
            >
              <Text style={[styles.sectionTitle, { color: theme.text }]}>📷 Last Image Scan</Text>
              {lastImage ? (
                <Text style={{ color: theme.text }}>
                  Food: <Text style={styles.bold}>{cap(lastImage.food)}</Text> | Status:{" "}
                  <Text style={styles.bold}>{cap(lastImage.status || "")}</Text>
                </Text>
              ) : (
                <Text style={{ color: theme.subtext }}>No image scans yet</Text>
              )}
            </Animated.View>

            <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 20 }]}>
              📝 Recent Sensor Checks
            </Text>
          </View>
        }
        renderItem={({ item, index }) => {
          const status = (item.status || "-").toLowerCase();
          const bg =
            status === "fresh"
              ? theme.name === "dark"
                ? "#064e3b"
                : "#ECFDF5"
              : status === "spoiled"
              ? theme.name === "dark"
                ? "#7f1d1d"
                : "#FEF2F2"
              : theme.card;
          return (
            <Animated.View
              entering={FadeInUp.delay(index * 50)}
              exiting={FadeOutDown}
              layout={Layout.springify()}
              style={[styles.checkItem, { backgroundColor: bg, borderColor: theme.border }]}
            >
              <Text style={[styles.checkFood, { color: theme.text }]}>{cap(item.food)}</Text>
              <Text style={[styles.checkStatus, { color: theme.subtext }]}>{cap(item.status)}</Text>
              <Text style={[styles.checkDate, { color: theme.subtext }]}>{fmt(item.createdAt)}</Text>
              {typeof item.nh3 === "number" && isFinite(item.nh3) && (
                <Text style={[styles.checkDate, { color: theme.subtext }]}>
                  NH₃: {item.nh3.toFixed(2)} ppm
                </Text>
              )}
            </Animated.View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <LottieView
              source={require("@/assets/animations/emptyState.json")}
              autoPlay
              loop
              style={styles.emptyAnim}
            />
            <Text style={[styles.emptyText, { color: theme.subtext }]}>
              No recent sensor scans yet.{"\n"}Start scanning to see your food history 🍎
            </Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 50 }}
      />
    </>
  );
}

// ===== Styles =====
const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  refreshContainer: { justifyContent: "center", alignItems: "center", height: 70 },
  refreshAnim: { width: 80, height: 80 },
  headerAnimationWrap: { alignItems: "center", justifyContent: "center", height: 160, marginBottom: 8 },
  headerAnimation: { width: 200, height: 200 },
  header: { fontSize: 24, fontWeight: "800", textAlign: "center" },
  subheader: { fontSize: 14, marginTop: -10 },
  statsContainer: { flexDirection: "row", gap: 12, marginTop: 8 },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
  },
  statNumber: { fontSize: 22, fontWeight: "800" },
  statLabel: { fontSize: 12, marginTop: 4 },
  sectionCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 16,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", marginBottom: 4 },
  bold: { fontWeight: "700" },
  checkItem: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginHorizontal: 16,
    marginTop: 10,
  },
  checkFood: { fontSize: 16, fontWeight: "700" },
  checkStatus: { fontSize: 14, fontWeight: "600", marginTop: 2 },
  checkDate: { fontSize: 12, marginTop: 2 },
  emptyContainer: { alignItems: "center", marginTop: 40 },
  emptyAnim: { width: 200, height: 200 },
  emptyText: { fontSize: 14, textAlign: "center", marginTop: -10 },
});
