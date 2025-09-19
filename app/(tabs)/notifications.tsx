import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
  Dimensions,
  StatusBar,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";

const { width } = Dimensions.get("window");
const BASE_URL = "http://192.168.8.102:5000";

type SensorRecord = {
  No: string;
  DateTime: string;
  FoodType: string;
  Status: string;
  NH3: string;
  R: string;
  G: string;
  B: string;
};

export default function NotificationsScreen() {
  const [history, setHistory] = useState<SensorRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await axios.get<SensorRecord[]>(`${BASE_URL}/sensor-history`);
      setHistory(res.data);
    } catch (err) {
      console.error("❌ Failed to fetch history:", err);
      Alert.alert("Error", "Could not load sensor history");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchHistory();
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    if (status.toLowerCase() === "fresh") {
      return {
        colors: ["#10b981", "#059669"] as const,
        textColor: "#065f46",
        bgColor: "#d1fae5",
        icon: "checkmark-circle",
      };
    } else {
      // Spoiled or anything else default → Spoiled
      return {
        colors: ["#ef4444", "#dc2626"] as const,
        textColor: "#7f1d1d",
        bgColor: "#fee2e2",
        icon: "alert-circle",
      };
    }
  };

  const formatDateTime = (dateTime: string) => {
    try {
      const date = new Date(dateTime);
      return {
        date: date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        time: date.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
    } catch {
      return { date: dateTime, time: "" };
    }
  };

  const renderSensorCard = ({ item, index }: { item: SensorRecord; index: number }) => {
    const statusConfig = getStatusColor(item.Status);
    const { date, time } = formatDateTime(item.DateTime);
    const nh3Value = parseFloat(item.NH3);

    return (
      <View style={[styles.cardContainer, { marginTop: index === 0 ? 0 : 12 }]}>
        <LinearGradient colors={["#ffffff", "#f8fafc"] as const} style={styles.cardGradient}>
          <View style={styles.cardHeader}>
            <View style={styles.statusContainer}>
              <LinearGradient colors={statusConfig.colors} style={styles.statusBadge}>
                <Ionicons
                  name={statusConfig.icon as any}
                  size={16}
                  color="white"
                  style={styles.statusIcon}
                />
                <Text style={styles.statusText}>{item.Status}</Text>
              </LinearGradient>
            </View>
            <View style={styles.dateTimeContainer}>
              <Text style={styles.dateText}>{date}</Text>
              <Text style={styles.timeText}>{time}</Text>
            </View>
          </View>

          <View style={styles.cardBody}>
            <Text style={styles.foodType}>{item.FoodType}</Text>

            <View style={styles.metricsContainer}>
              <View style={styles.metricItem}>
                <View style={styles.metricIcon}>
                  <Ionicons name="cloud" size={18} color="#64748b" />
                </View>
                <View style={styles.metricContent}>
                  <Text style={styles.metricLabel}>Ammonia Level</Text>
                  <Text
                    style={[
                      styles.metricValue,
                      {
                        color:
                          nh3Value > 50
                            ? "#dc2626"
                            : nh3Value > 25
                            ? "#f59e0b"
                            : "#10b981",
                      },
                    ]}
                  >
                    {item.NH3} ppm
                  </Text>
                </View>
              </View>

              <View style={styles.metricItem}>
                <View style={styles.metricIcon}>
                  <Ionicons name="color-palette" size={18} color="#64748b" />
                </View>
                <View style={styles.metricContent}>
                  <Text style={styles.metricLabel}>RGB Values</Text>
                  <View style={styles.rgbContainer}>
                    <View
                      style={[
                        styles.rgbDot,
                        { backgroundColor: `rgb(${item.R}, 0, 0)` },
                      ]}
                    />
                    <Text style={styles.rgbText}>{item.R}</Text>
                    <View
                      style={[
                        styles.rgbDot,
                        { backgroundColor: `rgb(0, ${item.G}, 0)` },
                      ]}
                    />
                    <Text style={styles.rgbText}>{item.G}</Text>
                    <View
                      style={[
                        styles.rgbDot,
                        { backgroundColor: `rgb(0, 0, ${item.B})` },
                      ]}
                    />
                    <Text style={styles.rgbText}>{item.B}</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </LinearGradient>
      </View>
    );
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <LinearGradient
        colors={["#3b82f6", "#1d4ed8"] as const}
        style={styles.headerGradient}
      >
        <View style={styles.headerContent}>
          <Ionicons name="analytics" size={28} color="white" />
          <Text style={styles.headerTitle}>Sensor History</Text>
          <Text style={styles.headerSubtitle}>
            Real-time food monitoring data
          </Text>
        </View>
      </LinearGradient>

      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{history.length}</Text>
          <Text style={styles.statLabel}>Total Records</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: "#10b981" }]}>
            {history.filter((item) => item.Status.toLowerCase() === "fresh").length}
          </Text>
          <Text style={styles.statLabel}>Fresh Items</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: "#ef4444" }]}>
            {history.filter((item) => item.Status.toLowerCase() === "spoiled").length}
          </Text>
          <Text style={styles.statLabel}>Spoiled Items</Text>
        </View>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="document-text-outline" size={64} color="#cbd5e1" />
      <Text style={styles.emptyTitle}>No History Available</Text>
      <Text style={styles.emptyText}>
        Sensor data will appear here once available
      </Text>
      <TouchableOpacity style={styles.retryButton} onPress={fetchHistory}>
        <Ionicons name="refresh" size={20} color="#3b82f6" />
        <Text style={styles.retryText}>Retry</Text>
      </TouchableOpacity>
    </View>
  );

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1d4ed8" />

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={styles.loadingText}>Loading sensor data...</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item.No}
          renderItem={renderSensorCard}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#3b82f6"]}
              tintColor="#3b82f6"
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#64748b",
    fontWeight: "500",
  },
  listContainer: { paddingBottom: 20 },
  headerContainer: { marginBottom: 24 },
  headerGradient: {
    paddingTop: StatusBar.currentHeight || 44,
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: { alignItems: "center", paddingTop: 20 },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
    marginTop: 12,
    textAlign: "center",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    marginTop: 4,
    textAlign: "center",
  },
  statsContainer: {
    flexDirection: "row",
    backgroundColor: "white",
    marginHorizontal: 20,
    marginTop: -20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  statItem: { flex: 1, alignItems: "center" },
  statNumber: { fontSize: 24, fontWeight: "bold", color: "#1e293b" },
  statLabel: { fontSize: 12, color: "#64748b", marginTop: 4, textAlign: "center" },
  statDivider: { width: 1, backgroundColor: "#e2e8f0", marginHorizontal: 16 },
  
  cardContainer: {
  width: width - 40,   // ensures cards fit nicely on screen
  marginHorizontal: 20,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.1,
  shadowRadius: 8,
  elevation: 4,
},

  cardGradient: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  statusContainer: { flex: 1 },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  statusIcon: { marginRight: 6 },
  statusText: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  dateTimeContainer: { alignItems: "flex-end" },
  dateText: { fontSize: 14, fontWeight: "600", color: "#1e293b" },
  timeText: { fontSize: 12, color: "#64748b", marginTop: 2 },
  cardBody: { gap: 16 },
  foodType: { fontSize: 20, fontWeight: "bold", color: "#1e293b", marginBottom: 4 },
  metricsContainer: { gap: 12 },
  metricItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  metricIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  metricContent: { flex: 1 },
  metricLabel: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  metricValue: { fontSize: 16, fontWeight: "bold", marginTop: 2 },
  rgbContainer: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  rgbDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 6,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  rgbText: { fontSize: 14, fontWeight: "600", color: "#374151", marginRight: 12 },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    paddingTop: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1e293b",
    marginTop: 16,
    textAlign: "center",
  },
  emptyText: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#dbeafe",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    marginTop: 24,
  },
  retryText: { fontSize: 14, fontWeight: "600", color: "#3b82f6", marginLeft: 8 },
});
