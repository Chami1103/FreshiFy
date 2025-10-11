import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import axios from "axios";
import { Palettes as Colors } from "@/constants/Colors";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";
import { SENSOR_BACKEND } from "@/constants/config";
import LottieView from "lottie-react-native";

type HistoryItem = {
  id: string;
  type: "sensor" | "image";
  food: string;
  status: string;
  createdAt: string;
};

const EMOJI_MAP: Record<string, string> = {
  Apple: "🍎",
  Banana: "🍌",
  Tomato: "🍅",
  "Bell Pepper": "🫑",
  Bittergourd: "🍈",
  Carrot: "🥕",
  "Chicken Curry": "🍛",
  "Dhal Curry": "🍛",
  General_Food: "🥗",
};

export default function CalendarScreen() {
  const { onScroll } = useHideOnScroll();
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [data, setData] = useState<HistoryItem[]>([]);
  const [filtered, setFiltered] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${SENSOR_BACKEND}/history?limit=100`);
      const items = (res.data || []).map((x: any, i: number) => ({
        id: x.id ?? x._id ?? `${i}-${x.createdAt}`,
        type: x.type,
        food: x.food,
        status: x.status,
        createdAt: x.createdAt,
      })) as HistoryItem[];
      setData(items);
    } catch (err) {
      console.warn("Calendar fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const selDate = date.toISOString().split("T")[0];
    setFiltered(data.filter((item) => item.createdAt?.startsWith(selDate)));
  }, [date, data]);

  const renderCard = ({ item }: { item: HistoryItem }) => {
    const emoji = EMOJI_MAP[item.food] || "🍴";
    const time = new Date(item.createdAt).toLocaleTimeString();
    const isFresh = item.status?.toLowerCase() === "fresh";
    const cardColor = isFresh ? "#ECFDF5" : "#FEF2F2";

    return (
      <View style={[styles.card, { backgroundColor: cardColor }]}>
        <View style={styles.emojiWrap}>
          <Text style={styles.emoji}>{emoji}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.food}>{item.food}</Text>
          <Text
            style={[
              styles.status,
              { color: isFresh ? "#047857" : "#B91C1C" },
            ]}
          >
            {item.status}
          </Text>
          <Text style={styles.time}>{time}</Text>
        </View>
      </View>
    );
  };

  const EmptyView = () => (
    <View style={styles.emptyBox}>
      <LottieView
        source={require("@/assets/animations/empty.json")}
        autoPlay
        loop
        style={{ width: 150, height: 150 }}
      />
      <Text style={styles.emptyText}>No records found for this date.</Text>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light.background }}>
      {/* Header */}
      <LinearGradient
        colors={["#10b981", "#3b82f6"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>📅 Calendar History</Text>
        <Text style={styles.headerSubtitle}>
          View all scans filtered by date
        </Text>
      </LinearGradient>

      {/* Date Picker */}
      <View style={styles.dateWrap}>
        <TouchableOpacity
          style={styles.dateButton}
          onPress={() => setShowPicker(true)}
        >
          <Feather name="calendar" size={18} color="#10b981" />
          <Text style={styles.dateText}>{date.toDateString()}</Text>
        </TouchableOpacity>

        {showPicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display="default"
            onChange={(_, d) => {
              setShowPicker(false);
              if (d) setDate(d);
            }}
          />
        )}
      </View>

      {/* FlatList - no ScrollView wrapper, fixed nested list warning */}
      {loading ? (
        <View style={styles.loadingBox}>
          <LottieView
            source={require("@/assets/animations/processing.json")}
            autoPlay
            loop
            style={{ width: 160, height: 160 }}
          />
          <Text style={styles.loadingText}>Loading records...</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={renderCard}
          onScroll={onScroll}
          scrollEventThrottle={16}
          contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
          ListEmptyComponent={<EmptyView />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#fff",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#f0fdf4",
    marginTop: 4,
  },
  dateWrap: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: "#E5E7EB",
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#10b981",
    borderRadius: 10,
    paddingVertical: 10,
    backgroundColor: "#ECFDF5",
    gap: 8,
  },
  dateText: { fontSize: 15, fontWeight: "600", color: "#065f46" },

  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  emojiWrap: {
    width: 56,
    height: 56,
    backgroundColor: "#fff",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    elevation: 1,
  },
  emoji: { fontSize: 30 },
  food: { fontSize: 16, fontWeight: "700", color: "#111827" },
  status: { fontSize: 14, fontWeight: "600", marginTop: 2 },
  time: { fontSize: 12, color: "#6b7280", marginTop: 2 },

  loadingBox: { flex: 1, alignItems: "center", justifyContent: "center" },
  loadingText: { color: "#6b7280", marginTop: 8, fontWeight: "500" },
  emptyBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 50,
  },
  emptyText: { color: "#6b7280", fontSize: 14, marginTop: 8 },
});
