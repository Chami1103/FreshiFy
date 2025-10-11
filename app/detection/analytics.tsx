// app/detection/analytics.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  RefreshControl,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  interpolate,
  Extrapolate,
} from "react-native-reanimated";
import * as RNAnimated from "react-native"; // for the charts cross-fade only

import {
  LineChart,
  BarChart,
  PieChart,
  ContributionGraph,
} from "react-native-chart-kit";
import { LinearGradient } from "expo-linear-gradient";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import axios from "axios";

import Colors from "@/constants/Colors";
import { useColorScheme } from "@/components/useColorScheme";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";
import BookLoader from "@/components/BookLoader";
import { SENSOR_BACKEND } from "@/constants/config";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CHART_WIDTH = SCREEN_WIDTH - 32;

const HISTORY_LIMIT = 30;
const POLL_MS = 10000;

// ===== Types
type Stats = { totalScans: number; freshCount: number; spoiledCount: number };

type HistoryItem =
  | {
      id: string;
      type: "sensor";
      food: string;
      status: string;
      nh3: number | null;
      rgb?: number[];
      createdAt: string; // ISO
    }
  | {
      id: string;
      type: "image";
      food: string;
      status: string;
      createdAt: string; // ISO
    };

// ===== Chart theme (kept neutral; chart-kit handles coloring)
const chartConfig = {
  backgroundGradientFrom: "#ffffff",
  backgroundGradientTo: "#ffffff",
  color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
  strokeWidth: 2,
  barPercentage: 0.7,
  decimalPlaces: 0,
  propsForLabels: { fontSize: 11, fontWeight: "500" },
};

// ===== Helpers
const dayKey = (d: Date) =>
  `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, "0")}-${d
    .getDate()
    .toString()
    .padStart(2, "0")}`;

const AnalyticsDashboard: React.FC = () => {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "light"];

  // useHideOnScroll provides the UI-thread onScroll handler + shared scrollY for header fades
  const { onScroll, scrollY } = useHideOnScroll();

  // local UI state
  const [timeRange, setTimeRange] = useState<
    "today" | "week" | "month" | "year" | "all"
  >("week");
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats>({
    totalScans: 0,
    freshCount: 0,
    spoiledCount: 0,
  });
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [avgNH3, setAvgNH3] = useState<number | null>(null);
  const [lastNH3Time, setLastNH3Time] = useState<string | null>(null);

  // cross-fade the charts when new data arrives (RN Animated to keep it simple)
  const chartsOpacity = useRef(new RNAnimated.Animated.Value(1)).current;
  const crossfadeCharts = () => {
    RNAnimated.Animated.sequence([
      RNAnimated.Animated.timing(chartsOpacity, {
        toValue: 0.35,
        duration: 220,
        useNativeDriver: true,
      }),
      RNAnimated.Animated.timing(chartsOpacity, {
        toValue: 1,
        duration: 320,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // fade the gradient header content slightly as you scroll (Reanimated)
  const headerFade = useAnimatedStyle(() => {
    const opacity = interpolate(scrollY.value, [0, 100], [1, 0.8], Extrapolate.CLAMP);
    return { opacity };
  });

  // ===== Fetchers
  const fetchAll = async (showInlineLoader = true) => {
    if (showInlineLoader) setRefreshing(true);
    try {
      const [statsRes, nh3Res, historyRes] = await Promise.all([
        axios.get<Stats>(`${SENSOR_BACKEND}/dashboard/stats`),
        axios.get(`${SENSOR_BACKEND}/live-nh3`),
        axios.get<HistoryItem[]>(`${SENSOR_BACKEND}/history`, {
          params: { limit: HISTORY_LIMIT },
        }),
      ]);

      setStats(statsRes.data);
      const nh3 =
        nh3Res.data && typeof nh3Res.data.nh3 === "number"
          ? nh3Res.data.nh3
          : null;
      setAvgNH3(nh3);
      setLastNH3Time(nh3Res.data?.createdAt ?? null);
      setHistory(Array.isArray(historyRes.data) ? historyRes.data : []);
      crossfadeCharts();
    } catch (e) {
      console.log("[analytics] fetch error:", e);
    } finally {
      if (loading) setLoading(false);
      if (showInlineLoader) setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAll(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const id = setInterval(() => fetchAll(false), POLL_MS);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  const onRefresh = () => fetchAll(true);

  // ===== Derived datasets from history
  const freshnessTrend = useMemo(() => {
    const byDay: Record<string, { fresh: number; spoiled: number; date: Date }> =
      {};
    history.forEach((item) => {
      const d = new Date(item.createdAt);
      const key = dayKey(d);
      if (!byDay[key]) byDay[key] = { fresh: 0, spoiled: 0, date: d };
      if (item.status?.toLowerCase() === "fresh") byDay[key].fresh += 1;
      else if (item.status?.toLowerCase() === "spoiled") byDay[key].spoiled += 1;
    });

    const rows = Object.values(byDay)
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .slice(-10);

    const labels = rows.map(
      (r) => `${r.date.getMonth() + 1}/${r.date.getDate()}`
    );
    const fresh = rows.map((r) => r.fresh);
    const spoiled = rows.map((r) => r.spoiled);

    return {
      labels,
      datasets: [
        { data: fresh, color: (o = 1) => `rgba(16,185,129,${o})`, strokeWidth: 3 },
        { data: spoiled, color: (o = 1) => `rgba(239,68,68,${o})`, strokeWidth: 3 },
      ],
      legend: ["Fresh", "Spoiled"],
    };
  }, [history]);

  const statusPieData = useMemo(
    () => [
      {
        name: "Fresh",
        population: stats.freshCount || 0,
        color: "#10b981",
        legendFontColor: "#4b5563",
        legendFontSize: 13,
      },
      {
        name: "Spoiled",
        population: stats.spoiledCount || 0,
        color: "#ef4444",
        legendFontColor: "#4b5563",
        legendFontSize: 13,
      },
    ],
    [stats]
  );

  const nh3Series = useMemo(() => {
    const sensors = history.filter((h) => h.type === "sensor").slice().reverse();
    const data = sensors
      .map((s: any) => (typeof s.nh3 === "number" ? s.nh3 : null))
      .filter((n) => typeof n === "number") as number[];
    const labels = sensors.map((s) => {
      const d = new Date(s.createdAt);
      return `${d.getHours().toString().padStart(2, "0")}:${d
        .getMinutes()
        .toString()
        .padStart(2, "0")}`;
    });

    const maxLabels = 8;
    if (labels.length > maxLabels) {
      const step = Math.ceil(labels.length / maxLabels);
      return {
        labels: labels.filter((_, i) => i % step === 0),
        datasets: [{ data: data.filter((_, i) => i % step === 0) }],
      };
    }
    return { labels, datasets: [{ data }] };
  }, [history]);

  const deviceUsage = useMemo(() => {
    const sensorCount = history.filter((h) => h.type === "sensor").length;
    const imageCount = history.filter((h) => h.type === "image").length;
    const total = sensorCount + imageCount || 1;
    return [
      {
        name: "Sensor",
        scans: sensorCount,
        percentage: Math.round((sensorCount / total) * 1000) / 10,
      },
      {
        name: "Camera",
        scans: imageCount,
        percentage: Math.round((imageCount / total) * 1000) / 10,
      },
    ];
  }, [history]);

  const heatmapData = useMemo(() => {
    const counts: Record<string, number> = {};
    history.forEach((h) => {
      const k = dayKey(new Date(h.createdAt));
      counts[k] = (counts[k] || 0) + 1;
    });
    return Object.entries(counts).map(([date, count]) => ({ date, count }));
  }, [history]);

  if (loading) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: theme.background },
        ]}
      >
        <BookLoader />
        <Text style={{ marginTop: 10, color: theme.subtext }}>
          Loading analytics…
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* HEADER */}
      <LinearGradient
        colors={["#10b981", "#3b82f6"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Animated.View style={[styles.headerContent, headerFade]}>
          <View>
            <Text style={styles.headerTitle}>Analytics Dashboard</Text>
            <Text style={styles.headerSubtitle}>Comprehensive food insights</Text>
          </View>

          {/* Small corner loader during background polling */}
          {refreshing ? (
            <View style={styles.inlineLoader}>
              <BookLoader size={90} showText={false} />
            </View>
          ) : (
            <TouchableOpacity style={styles.notificationButton}>
              <Feather name="bell" size={24} color="#ffffff" />
              <View style={styles.notificationBadge}>
                <Text style={styles.badgeText}>3</Text>
              </View>
            </TouchableOpacity>
          )}
        </Animated.View>
      </LinearGradient>

      {/* BODY */}
      <Animated.ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        // ✅ Reanimated handler from context, so header fades work and no RN error
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {/* Time Range (UI only) */}
        <View style={styles.timeRangeContainer}>
          <RNAnimated.ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            {["Today", "Week", "Month", "Year", "All"].map((range) => {
              const key = range.toLowerCase() as typeof timeRange;
              const active = timeRange === key;
              return (
                <TouchableOpacity
                  key={range}
                  style={[styles.timeButton, active && styles.timeButtonActive]}
                  onPress={() => setTimeRange(key)}
                >
                  <Text
                    style={[
                      styles.timeButtonText,
                      active && styles.timeButtonTextActive,
                    ]}
                  >
                    {range}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </RNAnimated.ScrollView>
        </View>

        {/* Key Metrics */}
        <RNAnimated.Animated.View style={{ opacity: chartsOpacity }}>
          <View style={styles.metricsGrid}>
            <MetricCard
              icon="activity"
              title="Total Scans"
              value={stats.totalScans}
              change={12.4}
              changeLabel="vs last week"
              color="#10b981"
            />
            <MetricCard
              icon="check-circle"
              title="Fresh Items"
              value={stats.freshCount}
              change={8.2}
              changeLabel="this week"
              color="#3b82f6"
            />
            <MetricCard
              icon="alert-circle"
              title="Spoiled Items"
              value={stats.spoiledCount}
              change={-3.5}
              changeLabel="decreased"
              color="#ef4444"
            />
            <MetricCard
              icon="molecule-co2"
              title="Avg NH₃ (ppm)"
              value={avgNH3 ?? "—"}
              change={-5.2}
              changeLabel="improved"
              color="#f59e0b"
              iconType="material"
            />
          </View>

          {/* Freshness Trend */}
          <View style={[styles.chartCard, { backgroundColor: theme.card }]}>
            <View style={styles.chartHeader}>
              <View>
                <Text style={[styles.chartTitle, { color: theme.text }]}>
                  Freshness Trend
                </Text>
                <Text style={[styles.chartSubtitle, { color: theme.subtext }]}>
                  Last ~10 days from recent activity
                </Text>
              </View>
              <Feather name="trending-up" size={22} color="#10b981" />
            </View>
            <LineChart
              data={freshnessTrend}
              width={CHART_WIDTH - 32}
              height={220}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
              withInnerLines={false}
              withOuterLines
              withDots
              withShadow={false}
              fromZero
            />
          </View>

          {/* Status Distribution */}
          <View style={[styles.chartCard, { backgroundColor: theme.card }]}>
            <View style={styles.chartHeader}>
              <View>
                <Text style={[styles.chartTitle, { color: theme.text }]}>
                  Status Distribution
                </Text>
                <Text style={[styles.chartSubtitle, { color: theme.subtext }]}>
                  Live totals from database
                </Text>
              </View>
              <Feather name="pie-chart" size={22} color="#3b82f6" />
            </View>
            <PieChart
              data={statusPieData}
              width={CHART_WIDTH - 32}
              height={220}
              chartConfig={chartConfig}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              center={[10, 0]}
              absolute
            />
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <View style={[styles.statDot, { backgroundColor: "#10b981" }]} />
                <Text style={[styles.statLabel, { color: theme.subtext }]}>
                  Fresh:{" "}
                </Text>
                <Text style={[styles.statValue, { color: theme.text }]}>
                  {stats.freshCount} items
                </Text>
              </View>
              <View style={styles.statItem}>
                <View style={[styles.statDot, { backgroundColor: "#ef4444" }]} />
                <Text style={[styles.statLabel, { color: theme.subtext }]}>
                  Spoiled:{" "}
                </Text>
                <Text style={[styles.statValue, { color: theme.text }]}>
                  {stats.spoiledCount} items
                </Text>
              </View>
            </View>
          </View>

          {/* NH3 Timeline */}
          <View style={[styles.chartCard, { backgroundColor: theme.card }]}>
            <View style={styles.chartHeader}>
              <View>
                <Text style={[styles.chartTitle, { color: theme.text }]}>
                  NH₃ Concentration
                </Text>
                <Text style={[styles.chartSubtitle, { color: theme.subtext }]}>
                  From recent sensor readings
                </Text>
              </View>
              <MaterialCommunityIcons name="air-filter" size={22} color="#3b82f6" />
            </View>
            <LineChart
              data={
                (nh3Series as any).labels?.length
                  ? nh3Series
                  : { labels: ["—"], datasets: [{ data: [0] }] }
              }
              width={CHART_WIDTH - 32}
              height={220}
              chartConfig={{
                ...chartConfig,
                color: (o = 1) => `rgba(59,130,246,${o})`,
              }}
              bezier
              style={styles.chart}
              withInnerLines
              withOuterLines
              withDots
              withShadow={false}
              fromZero
            />
            <View style={styles.nh3Warning}>
              <Feather name="info" size={16} color="#f59e0b" />
              <Text style={styles.warningText}>
                Latest NH₃ sample:{" "}
                {lastNH3Time ? new Date(lastNH3Time).toLocaleString() : "—"}
              </Text>
            </View>
          </View>

          {/* Device Usage */}
          <View style={[styles.chartCard, { backgroundColor: theme.card }]}>
            <View style={styles.chartHeader}>
              <View>
                <Text style={[styles.chartTitle, { color: theme.text }]}>
                  Scan Method Usage
                </Text>
                <Text style={[styles.chartSubtitle, { color: theme.subtext }]}>
                  Sensor vs Camera (recent)
                </Text>
              </View>
              <MaterialCommunityIcons name="devices" size={22} color="#3b82f6" />
            </View>
            <BarChart
              data={{
                labels: deviceUsage.map((d) => d.name),
                datasets: [{ data: deviceUsage.map((d) => d.scans) }],
              }}
              width={CHART_WIDTH - 32}
              height={220}
              chartConfig={chartConfig}
              style={styles.chart}
              showValuesOnTopOfBars
              fromZero
              // required props in current d.ts
              yAxisLabel=""
              yAxisSuffix=""
            />
            {deviceUsage.map((device, i) => (
              <View key={i} style={styles.progressBarContainer}>
                <View style={styles.progressBarHeader}>
                  <View style={styles.progressBarTitle}>
                    <MaterialCommunityIcons
                      name={device.name === "Sensor" ? "chip" : "camera"}
                      size={18}
                      color={device.name === "Sensor" ? "#10b981" : "#3b82f6"}
                    />
                    <Text style={[styles.progressBarLabel, { color: theme.text }]}>
                      {device.name}
                    </Text>
                  </View>
                  <Text style={[styles.progressBarValue, { color: theme.subtext }]}>
                    {device.scans} ({device.percentage}%)
                  </Text>
                </View>
                <View style={styles.progressBarTrack}>
                  <View
                    style={[
                      styles.progressBarFill,
                      {
                        width: `${device.percentage}%`,
                        backgroundColor:
                          device.name === "Sensor" ? "#10b981" : "#3b82f6",
                      },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        </RNAnimated.Animated.View>

        {/* Summary */}
        <View style={[styles.summaryCard, { backgroundColor: theme.card }]}>
          <Text style={[styles.summaryTitle, { color: theme.text }]}>
            Quick Summary
          </Text>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: "#10b981" }]}>
                {stats.totalScans}
              </Text>
              <Text style={[styles.summaryLabel, { color: theme.subtext }]}>
                Total
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: "#10b981" }]}>
                {stats.freshCount}
              </Text>
              <Text style={[styles.summaryLabel, { color: theme.subtext }]}>
                Fresh
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: "#10b981" }]}>
                {stats.spoiledCount}
              </Text>
              <Text style={[styles.summaryLabel, { color: theme.subtext }]}>
                Spoiled
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: "#10b981" }]}>
                {avgNH3 ?? "—"}
              </Text>
              <Text style={[styles.summaryLabel, { color: theme.subtext }]}>
                Avg NH₃
              </Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.subtext }]}>
            Auto-updating every 10s • Last update:{" "}
            {lastNH3Time ? new Date(lastNH3Time).toLocaleString() : "—"}
          </Text>
          <TouchableOpacity onPress={() => fetchAll(true)}>
            <Text style={styles.exportText}>Refresh now →</Text>
          </TouchableOpacity>
        </View>
      </Animated.ScrollView>
    </View>
  );
};

// ===== Metric Card (local)
type MetricCardProps = {
  icon: string;
  title: string;
  value: number | string;
  change: number;
  changeLabel: string;
  color: string;
  iconType?: "feather" | "material";
};

const MetricCard: React.FC<MetricCardProps> = ({
  icon,
  title,
  value,
  change,
  changeLabel,
  color,
  iconType = "feather",
}) => (
  <View style={[styles.metricCard, { borderLeftColor: color }]}>
    <View style={styles.metricHeader}>
      {iconType === "feather" ? (
        <Feather name={icon as any} size={22} color={color} />
      ) : (
        <MaterialCommunityIcons name={icon as any} size={22} color={color} />
      )}
      <Text style={styles.metricTitle}>{title}</Text>
    </View>
    <Text style={styles.metricValue}>{value}</Text>
    <View style={styles.metricChange}>
      <Feather
        name={change >= 0 ? "trending-up" : "trending-down"}
        size={14}
        color={change >= 0 ? "#10b981" : "#ef4444"}
      />
      <Text
        style={[
          styles.changeText,
          { color: change >= 0 ? "#10b981" : "#ef4444" },
        ]}
      >
        {Math.abs(change)}% {changeLabel}
      </Text>
    </View>
  </View>
);

// ===== Styles
const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },

  header: {
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: { fontSize: 28, fontWeight: "bold", color: "#ffffff", marginBottom: 4 },
  headerSubtitle: { fontSize: 14, color: "#ffffff", opacity: 0.9 },
  notificationButton: { position: "relative" },
  notificationBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: "#ef4444",
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  badgeText: { color: "#ffffff", fontSize: 10, fontWeight: "bold" },
  inlineLoader: { width: 90, height: 80 },

  scrollView: { flex: 1 },

  timeRangeContainer: { paddingVertical: 16, paddingLeft: 16 },
  timeButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "#ffffff",
    marginRight: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  timeButtonActive: { backgroundColor: "#10b981", borderColor: "#10b981" },
  timeButtonText: { fontSize: 14, fontWeight: "600", color: "#6b7280" },
  timeButtonTextActive: { color: "#ffffff" },

  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    justifyContent: "space-between",
    marginTop: 16,
  },
  metricCard: {
    width: (SCREEN_WIDTH - 44) / 2,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderLeftWidth: 4,
  },
  metricHeader: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  metricTitle: { fontSize: 13, color: "#6b7280", marginLeft: 8, fontWeight: "500" },
  metricValue: { fontSize: 28, fontWeight: "bold", color: "#111827", marginBottom: 8 },
  metricChange: { flexDirection: "row", alignItems: "center" },
  changeText: { fontSize: 12, marginLeft: 4, fontWeight: "600" },

  chartCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  chartTitle: { fontSize: 18, fontWeight: "bold", color: "#111827", marginBottom: 4 },
  chartSubtitle: { fontSize: 13, color: "#6b7280" },
  chart: { marginVertical: 8, borderRadius: 16 },

  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#f3f4f6",
  },
  statItem: { flexDirection: "row", alignItems: "center" },
  statDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  statLabel: { fontSize: 13, color: "#6b7280" },
  statValue: { fontSize: 13, fontWeight: "bold", color: "#111827" },

  nh3Warning: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fef3c7",
    padding: 12,
    borderRadius: 12,
    marginTop: 12,
  },
  warningText: { fontSize: 12, color: "#92400e", marginLeft: 8, flex: 1 },

  progressBarContainer: { marginTop: 8, marginBottom: 10 },
  progressBarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  progressBarTitle: { flexDirection: "row", alignItems: "center" },
  progressBarLabel: { fontSize: 14, fontWeight: "600", color: "#111827", marginLeft: 8 },
  progressBarValue: { fontSize: 14, fontWeight: "bold", color: "#6b7280" },
  progressBarTrack: {
    height: 10,
    backgroundColor: "#f3f4f6",
    borderRadius: 5,
    overflow: "hidden",
  },
  progressBarFill: { height: "100%", borderRadius: 5 },

  summaryCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 16,
    marginTop: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  summaryTitle: { fontSize: 18, fontWeight: "bold", color: "#111827" },
  summaryGrid: { flexDirection: "row", justifyContent: "space-between", marginTop: 16 },
  summaryItem: { alignItems: "center", flex: 1 },
  summaryValue: { fontSize: 20, fontWeight: "bold", color: "#10b981", marginBottom: 4 },
  summaryLabel: { fontSize: 14, color: "#6b7280" },

  footer: { padding: 20, alignItems: "center" },
  footerText: { fontSize: 13, color: "#6b7280", marginBottom: 8 },
  exportText: { fontSize: 14, color: "#3b82f6", fontWeight: "600" },
});

export default AnalyticsDashboard;
