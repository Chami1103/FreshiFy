// app/(tabs)/Notifications.tsx

import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { View, Text, StyleSheet, RefreshControl } from "react-native";
import Animated, { useAnimatedStyle, withTiming } from "react-native-reanimated";
import axios from "axios";

import Colors from "@/constants/Colors";
import { useColorScheme } from "@/components/useColorScheme";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";
import { NOTIFY_BACKEND, SENSOR_BACKEND } from "@/constants/config";


// ---- Types ----
type NotificationDoc = { id: string; message: string; createdAt: string };
type HistoryItem = {
  id?: string;
  type: "image" | "sensor";
  food?: string | null;
  status?: string | null;
  nh3?: number | null;
  createdAt?: string | null;
};

type AlertItem = {
  id: string;
  source: "notification" | "sensor-history" | "image-history";
  food?: string;
  status?: string;
  nh3?: number | null;
  dateISO: string;
  raw?: string;
};

// ---- Local Status Color Map ----
const STATUS_COLORS = {
  info: "#38A711",     // system notifications
  spoiled: "#f90202ff",  // sensor alerts
  warning: "#FACC15",  // image alerts
} as const;

// ---- Helpers ----
const fmtLocal = (s?: string | null) => {
  if (!s) return "-";
  const dt = new Date(s);
  return isNaN(dt.getTime()) ? String(s) : dt.toLocaleString();
};

const parseNotification = (doc: NotificationDoc): AlertItem => {
  const raw = (doc?.message ?? "").toString();
  const createdAt = doc?.createdAt ?? new Date().toISOString();

  try {
    const p = JSON.parse(raw);
    return {
      id: `n-${doc.id}`,
      source: "notification",
      food: p.food ?? p.Food,
      status: p.status ?? p.Status,
      nh3: p.nh3 ?? p.NH3 ?? null,
      dateISO: p.date ?? p.DateTime ?? createdAt,
      raw,
    };
  } catch {}

  try {
    const pairs = raw.split(/[;,]\s*/);
    const kv: Record<string, string> = {};
    pairs.forEach((q) => {
      const [k, v] = q.split("=").map((s) => s?.trim());
      if (k && v) kv[k.toLowerCase()] = v;
    });
    return {
      id: `n-${doc.id}`,
      source: "notification",
      food: kv.food,
      status: kv.status,
      nh3: kv.nh3 ? Number(kv.nh3) : null,
      dateISO: kv.date || createdAt,
      raw,
    };
  } catch {}

  return {
    id: `n-${doc.id}`,
    source: "notification",
    food: raw || "Notification",
    status: undefined,
    nh3: null,
    dateISO: createdAt,
    raw,
  };
};

const parseSpoiledFromHistory = (h: HistoryItem): AlertItem | null => {
  const status = (h.status || "").toLowerCase();
  if (status !== "spoiled") return null;
  return {
    id: `h-${h.id || `${h.type}-${h.createdAt}-${h.food}`}`,
    source: h.type === "image" ? "image-history" : "sensor-history",
    food: h.food || (h.type === "image" ? "Unknown" : "General_Food"),
    status: "Spoiled",
    nh3: typeof h.nh3 === "number" ? h.nh3 : null,
    dateISO: h.createdAt || new Date().toISOString(),
  };
};

export default function NotificationsTab() {
  const { onScroll, showHeader } = useHideOnScroll();
  const scheme = useColorScheme();
  const theme = Colors[scheme ?? "light"];

  const [notifDocs, setNotifDocs] = useState<NotificationDoc[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [nRes, hRes] = await Promise.all([
        axios.get<NotificationDoc[]>(`${NOTIFY_BACKEND.replace(/\/$/, "")}/notifications?limit=50`, { timeout: 7000 }),
        axios.get<HistoryItem[]>(`${SENSOR_BACKEND.replace(/\/$/, "")}/history?limit=50`, { timeout: 7000 }),
      ]);
      setNotifDocs(Array.isArray(nRes.data) ? nRes.data : []);
      setHistory(Array.isArray(hRes.data) ? hRes.data : []);
    } catch (e: any) {
      setError(e?.message || "Failed to fetch alerts");
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(fetchAll, 15000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
      pollRef.current = null;
    };
  }, [fetchAll]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAll();
    setRefreshing(false);
  };

  const alerts: AlertItem[] = useMemo(() => {
    const fromNotif = notifDocs.map(parseNotification);
    const fromHist = history.map(parseSpoiledFromHistory).filter(Boolean) as AlertItem[];

    const map = new Map<string, AlertItem>();
    [...fromNotif, ...fromHist].forEach((it) => map.set(it.id, it));

    const arr = Array.from(map.values());
    arr.sort((a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime());
    return arr;
  }, [notifDocs, history]);

  const AnimatedFlatList =
    Animated.FlatList as unknown as typeof import("react-native").FlatList<AlertItem>;

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(showHeader.value ? 1 : 0, { duration: 250 }),
    transform: [{ translateY: withTiming(showHeader.value ? 0 : -80, { duration: 250 }) }],
  }));

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Animated header card */}
      <Animated.View
        style={[
          styles.headerCard,
          { backgroundColor: theme.card, borderColor: theme.border },
          headerAnimatedStyle,
        ]}
      >
        
        <Text style={[styles.headerText, { color: theme.text }]}>⚠️ Spoiled Food Alerts</Text>
      </Animated.View>

      {error ? (
        <View style={{ paddingHorizontal: 16, paddingBottom: 6 }}>
          <Text style={{ color: "#ef4444", fontWeight: "600" }}>{error}</Text>
          <Text style={{ color: theme.subtext, marginTop: 6 }}>
            Check {NOTIFY_BACKEND}/notifications and {SENSOR_BACKEND}/history endpoints.
          </Text>
        </View>
      ) : null}

      <AnimatedFlatList
        data={alerts}
        keyExtractor={(i) => i.id}
        onScroll={onScroll}
        scrollEventThrottle={16}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: "#E5E7EB" }]}>
            <View style={styles.rowBetween}>
              <Text style={[styles.food, { color: theme.text }]}>{item.food || "Unknown food"}</Text>
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor:
                      item.source === "notification"
                        ? STATUS_COLORS.info
                        : item.source === "sensor-history"
                        ? STATUS_COLORS.spoiled
                        : STATUS_COLORS.warning,
                  },
                ]}
              >
                <Text style={styles.badgeText}>
                  {item.source === "notification"
                    ? "System"
                    : item.source === "sensor-history"
                    ? "Sensor"
                    : "Image"}
                </Text>
              </View>
            </View>

            {item.status && (
              <Text style={[styles.status, { color: theme.subtext }]}>Status: {item.status}</Text>
            )}
            {item.nh3 != null && (
              <Text style={[styles.status, { color: theme.subtext }]}>NH₃: {item.nh3} ppm</Text>
            )}
            <Text style={[styles.date, { color: theme.subtext }]}>{fmtLocal(item.dateISO)}</Text>
            {item.raw && !item.status && (
              <Text style={[styles.raw, { color: theme.subtext }]}>Note: {item.raw}</Text>
            )}
          </View>
        )}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: theme.subtext }]}>
            No alerts yet. Try running a sensor check or add via POST {NOTIFY_BACKEND}/notify
          </Text>
        }
        contentContainerStyle={{ paddingBottom: 24, paddingHorizontal: 16 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  headerCard: {
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  headerText: { fontSize: 20, fontWeight: "800", marginLeft: 6 },

  card: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
  },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeText: { color: "#fff", fontWeight: "800", fontSize: 12 },
  food: { fontSize: 18, fontWeight: "700" },
  status: { fontSize: 14, fontWeight: "600" },
  date: { fontSize: 12, marginTop: 4 },
  raw: { fontSize: 12, marginTop: 6 },
  empty: { textAlign: "center", marginTop: 40 },
});

