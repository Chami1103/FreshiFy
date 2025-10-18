import React, { useMemo, useCallback, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/context/ToastContext";
import { useNotifyData } from "@/hooks/useNotifyData";
import { BellAlertIcon, ChipIcon, CameraIcon } from "@/components/Icons";
import type { AlertItem, NotificationDoc, HistoryItem } from "@/types";

const fmtLocal = (s?: string | null) =>
  s ? new Date(s).toLocaleString() : "-";

const capitalize = (s?: string | null) =>
  s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "-";

const parseNotification = (doc: NotificationDoc): AlertItem => {
  try {
    const p = JSON.parse(doc.message);
    return {
      id: `n-${doc.id}`,
      source: "notification",
      food: p.food ?? p.Food ?? "System Message",
      status: p.status ?? p.Status,
      ethylene: p.ethylene ?? p.Ethylene ?? null,
      rgb: p.rgb ?? null,
      dateISO: p.date ?? p.DateTime ?? doc.createdAt,
      raw: doc.message,
    };
  } catch {
    return {
      id: `n-${doc.id}`,
      source: "notification",
      food: "System Message",
      status: "info",
      ethylene: null,
      rgb: null,
      dateISO: doc.createdAt,
      raw: doc.message,
    };
  }
};

const parseSpoiledFromHistory = (h: HistoryItem): AlertItem | null => {
  const status = (h.status || "").toLowerCase();
  if (status !== "spoiled" && status !== "warning") return null;
  return {
    id: `h-${h.id}`,
    source: h.type === "image" ? "image-history" : "sensor-history",
    food: h.food,
    status: h.status,
    ethylene: h.ethylene ?? null,
    rgb: h.rgb ?? null,
    dateISO: h.createdAt,
  };
};

export default function NotificationsPage() {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const { loading, error, getData, refresh } = useNotifyData();

  const data = getData();

  useEffect(() => {
    if (error) showToast(error, "error");
  }, [error]);

  const alerts = useMemo((): AlertItem[] => {
    if (!data) return [];
    const fromNotif = data.notifications.map(parseNotification);
    const fromHist = data.history
      .map(parseSpoiledFromHistory)
      .filter((i): i is AlertItem => !!i);
    const combined = [...fromNotif, ...fromHist];
    combined.sort(
      (a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime()
    );
    return combined;
  }, [data]);

  const getSourceProps = useCallback(
    (source: AlertItem["source"], status?: string) => {
      const s = (status || "").toLowerCase();
      const color =
        s === "spoiled"
          ? theme.statusSpoiled
          : s === "warning"
          ? theme.statusWarning
          : theme.tint;
      switch (source) {
        case "notification":
          return { label: "System", color: theme.subtext, icon: BellAlertIcon };
        case "sensor-history":
          return { label: "Sensor", color, icon: ChipIcon };
        case "image-history":
          return { label: "Image", color, icon: CameraIcon };
        default:
          return { label: "Unknown", color: theme.subtext, icon: BellAlertIcon };
      }
    },
    [theme]
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={refresh} />
      }
      contentContainerStyle={{ padding: 16 }}
    >
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>
          🔔 Alerts & History
        </Text>
        <Text style={[styles.headerSubtitle, { color: theme.subtext }]}>
          Real-time system alerts and scan history.
        </Text>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={theme.tint} />
        </View>
      ) : (
        <>
          {/* Alerts */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              ⚠️ Critical & Advisory Alerts
            </Text>
            {alerts.length === 0 ? (
              <View
                style={[
                  styles.emptyCard,
                  { backgroundColor: theme.card, borderColor: theme.border },
                ]}
              >
                <BellAlertIcon width={48} height={48} color={theme.subtext} />
                <Text style={[styles.emptyTitle, { color: theme.text }]}>
                  All Clear!
                </Text>
                <Text style={[styles.emptyText, { color: theme.subtext }]}>
                  No new alerts available.
                </Text>
              </View>
            ) : (
              alerts.map((item: AlertItem) => {
                const src = getSourceProps(item.source, item.status);
                const status = capitalize(item.status);
                const color =
                  item.status?.toLowerCase() === "info"
                    ? theme.subtext
                    : src.color;
                const Icon = src.icon;

                return (
                  <View
                    key={item.id}
                    style={[
                      styles.alertCard,
                      { backgroundColor: theme.card, borderLeftColor: color },
                    ]}
                  >
                    <View style={styles.row}>
                      <View
                        style={[
                          styles.iconCircle,
                          { backgroundColor: `${src.color}25` },
                        ]}
                      >
                        <Icon width={22} height={22} color={src.color} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={styles.rowBetween}>
                          <Text style={[styles.foodText, { color: theme.text }]}>
                            {item.food}
                          </Text>
                          <Text
                            style={[styles.statusText, { color: color }]}
                          >
                            {status}
                          </Text>
                        </View>
                        <View style={styles.rowInfo}>
                          <Text style={[styles.subText, { color: theme.subtext }]}>
                            {src.label} Alert
                          </Text>
                          {item.ethylene && (
                            <Text style={[styles.subText, { color: theme.subtext }]}>
                              Ethylene: {item.ethylene} ppm
                            </Text>
                          )}
                        </View>
                        <Text style={[styles.dateText, { color: theme.subtext }]}>
                          {fmtLocal(item.dateISO)}
                        </Text>
                        {item.raw &&
                          item.source === "notification" &&
                          !item.status && (
                            <Text
                              style={[
                                styles.noteText,
                                {
                                  color: theme.subtext,
                                  backgroundColor: theme.background,
                                },
                              ]}
                            >
                              Note: {item.raw}
                            </Text>
                          )}
                      </View>
                    </View>
                  </View>
                );
              })
            )}
          </View>

          {/* History */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              📜 Full Scan History
            </Text>
            {data?.history.map((item: HistoryItem) => {
              const s = item.status.toLowerCase();
              const statusColor =
                s === "fresh"
                  ? theme.statusFresh
                  : s === "spoiled"
                  ? theme.statusSpoiled
                  : theme.statusWarning;
              const Icon = item.type === "sensor" ? ChipIcon : CameraIcon;

              return (
                <View
                  key={item.id}
                  style={[
                    styles.historyCard,
                    { backgroundColor: theme.card, borderColor: theme.border },
                  ]}
                >
                  <View style={styles.rowBetween}>
                    <View style={styles.row}>
                      <Icon width={22} height={22} color={theme.subtext} />
                      <View style={{ marginLeft: 8 }}>
                        <Text style={[styles.foodText, { color: theme.text }]}>
                          {capitalize(item.food)}
                        </Text>
                        <Text style={[styles.dateText, { color: theme.subtext }]}>
                          {fmtLocal(item.createdAt)}
                        </Text>
                      </View>
                    </View>
                    <View style={{ alignItems: "flex-end" }}>
                      <Text
                        style={[styles.statusText, { color: statusColor }]}
                      >
                        {capitalize(item.status)}
                      </Text>
                      {item.ethylene && (
                        <Text style={[styles.subText, { color: theme.subtext }]}>
                          {item.ethylene.toFixed(2)} ppm
                        </Text>
                      )}
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { alignItems: "center", justifyContent: "center", height: 200 },
  header: { marginBottom: 20 },
  headerTitle: { fontSize: 26, fontWeight: "800" },
  headerSubtitle: { fontSize: 14, marginTop: 4 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 20, fontWeight: "700", marginBottom: 12 },
  emptyCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
  },
  emptyTitle: { fontSize: 18, fontWeight: "700", marginTop: 6 },
  emptyText: { fontSize: 13, textAlign: "center", marginTop: 4 },
  alertCard: {
    borderLeftWidth: 4,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    elevation: 2,
  },
  iconCircle: { padding: 8, borderRadius: 999, marginRight: 8 },
  row: { flexDirection: "row", alignItems: "center" },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rowInfo: { flexDirection: "row", gap: 8, marginTop: 4 },
  foodText: { fontSize: 16, fontWeight: "700" },
  statusText: { fontSize: 14, fontWeight: "600" },
  dateText: { fontSize: 12, marginTop: 4 },
  subText: { fontSize: 13 },
  noteText: {
    fontSize: 12,
    marginTop: 6,
    padding: 6,
    borderRadius: 8,
  },
  historyCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    elevation: 2,
  },
});
