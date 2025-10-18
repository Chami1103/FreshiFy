// app/(tabs)/Home.tsx
import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import Animated from "react-native-reanimated";
import axios from "axios";
import { Palettes as Colors } from "@/constants/Colors";
import { useColorScheme } from "@/components/useColorScheme";
import { StatusBar } from "expo-status-bar";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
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
  rgb?: number[] | null;
  createdAt?: string | null;
};

// ===== Utils =====
const fmt = (iso?: string | null) => {
  if (!iso) return "-";
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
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
  //const colorScheme = useColorScheme();
  //const theme = colorScheme === "dark" ? Colors.dark : Colors.light;
  
const {theme } = useTheme();
  const { onScroll } = useHideOnScroll();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [stats, setStats] = useState<StatsRes>({
    totalScans: 0,
    freshCount: 0,
    spoiledCount: 0,
  });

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
        axios
          .get<LastSensorRes>(`${SENSOR_BACKEND}/dashboard/last-sensor`)
          .catch(() => ({ data: null })),
        axios
          .get<LastImageRes>(`${IMAGE_BACKEND}/dashboard/last-image`)
          .catch(() => ({ data: null })),
        axios.get<HistoryItem[]>(`${SENSOR_BACKEND}/history?limit=30`).catch(() => ({
          data: [],
        })),
      ]);

      setStats({
        totalScans: safeNumber(s.data?.totalScans, 0),
        freshCount: safeNumber(s.data?.freshCount, 0),
        spoiledCount: safeNumber(s.data?.spoiledCount, 0),
      });

      setLastSensor(ls.data ?? null);
      setLastImage(li.data ?? null);

      // ✅ Filter only user sensor scans
      const list = Array.isArray(h.data)
        ? h.data.filter((it) => it.type === "sensor")
        : [];

      const normalized: HistoryItem[] = list.map((it, idx) => ({
        id: it.id || `${it.createdAt || idx}-${it.food || ""}`,
        type: "sensor",
        food: it.food ?? "General_Food",
        status: it.status ?? "-",
        nh3: typeof it.nh3 === "number" ? it.nh3 : null,
        rgb: Array.isArray(it.rgb) ? it.rgb : null,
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
    await loadOnce();
    setRefreshing(false);
  }, [loadOnce]);

  // ===== Sub Components =====
  const StatCard = ({ label, value }: { label: string; value: number }) => (
    <View style={[styles.statCard, { backgroundColor: theme.card }]}>
      <Text style={[styles.statNumber, { color: theme.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: theme.subtext }]}>{label}</Text>
    </View>
  );

  // ===== Loading State =====
  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <StatusBar hidden animated hideTransitionAnimation="fade" />
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 12, color: theme.subtext }}>Loading Sensor Data…</Text>
      </View>
    );
  }

  // ===== Render =====
  return (
    <>
      <StatusBar hidden animated hideTransitionAnimation="fade" />

      <Animated.FlatList
        data={scans}
        keyExtractor={(item) => item.id || `${item.createdAt}-${item.food}`}
        onScroll={onScroll}
        scrollEventThrottle={16}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListHeaderComponent={
          <View style={{ padding: 16 }}>
            <Text style={[styles.header, { color: theme.text }]}>🏠 Freshify Dashboard</Text>
            <Text style={[styles.subheader, { color: theme.subtext }]}>
              AI-Powered Food Safety
            </Text>

            {/* Stats */}
            <View style={styles.statsContainer}>
              <StatCard label="Scans" value={safeNumber(stats.totalScans, 0)} />
              <StatCard label="Fresh" value={safeNumber(stats.freshCount, 0)} />
              <StatCard label="Spoiled" value={safeNumber(stats.spoiledCount, 0)} />
            </View>

            {/* Last Sensor */}
            <View style={[styles.sectionCard, { backgroundColor: theme.card }]}>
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
            </View>

            {/* Last Image */}
            <View style={[styles.sectionCard, { backgroundColor: theme.card }]}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>📷 Last Image Scan</Text>
              {lastImage ? (
                <Text style={{ color: theme.text }}>
                  Food: <Text style={styles.bold}>{cap(lastImage.food)}</Text> | Status:{" "}
                  <Text style={styles.bold}>{cap(lastImage.status || "")}</Text>
                </Text>
              ) : (
                <Text style={{ color: theme.subtext }}>No image scans yet</Text>
              )}
            </View>

            <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 16 }]}>
              📝 Recent Sensor Checks
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const status = (item.status || "-").toLowerCase();
          return (
            <View
              style={[
                styles.checkItem,
                {
                  backgroundColor:
                    status === "fresh" ? "#ECFDF5" : status === "spoiled" ? "#FEF2F2" : "#F8FAFC",
                  borderColor: "#E5E7EB",
                },
              ]}
            >
              <Text style={styles.checkFood}>{cap(item.food)}</Text>
              <Text style={styles.checkStatus}>{cap(item.status)}</Text>
              <Text style={styles.checkDate}>{fmt(item.createdAt)}</Text>
              {typeof item.nh3 === "number" && isFinite(item.nh3) && (
                <Text style={styles.checkDate}>NH₃: {item.nh3.toFixed(2)} ppm</Text>
              )}
            </View>
          );
        }}
        ListEmptyComponent={
          <Text style={{ color: theme.subtext, padding: 16 }}>No recent sensor scans.</Text>
        }
        contentContainerStyle={{ paddingBottom: 40 }}
      />
    </>
  );
}

// ===== Styles =====
const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { fontSize: 24, fontWeight: "700" },
  subheader: { fontSize: 14, marginTop: 4 },
  statsContainer: { flexDirection: "row", gap: 12, marginTop: 16 },
  statCard: { flex: 1, padding: 16, borderRadius: 16, elevation: 1 },
  statNumber: { fontSize: 22, fontWeight: "700" },
  statLabel: { fontSize: 12, marginTop: 4 },
  sectionCard: { padding: 16, borderRadius: 16, marginTop: 16 },
  sectionTitle: { fontSize: 16, fontWeight: "700" },
  bold: { fontWeight: "700" },
  checkItem: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginHorizontal: 16,
    marginTop: 8,
  },
  checkFood: { fontSize: 16, fontWeight: "700" },
  checkStatus: { fontSize: 14, fontWeight: "700", marginTop: 2 },
  checkDate: { fontSize: 12, marginTop: 2 },
});

