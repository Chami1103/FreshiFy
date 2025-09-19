import { View, Text, StyleSheet, FlatList } from "react-native";
import { useScans } from "../../context/ScanContext"; // ✅ typed

export default function HomeScreen(): JSX.Element {
  const { scans } = useScans();

  const totalScans: number = scans.length;
  const freshCount: number = scans.filter((s) => s.status === "Fresh").length;
  const spoiledCount: number = scans.filter((s) => s.status === "Spoiled").length;
  const lastSensor = scans.find((s) => s.type === "sensor");
  const lastImage = scans.find((s) => s.type === "image");
  const liveNh3: number = lastSensor?.nh3 ?? 0;

  return (
    <View style={styles.container}>
      <Text style={styles.header}>🏠 Freshify Dashboard</Text>
      <Text style={styles.subheader}>AI-Powered Food Safety</Text>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{totalScans}</Text>
          <Text style={styles.statLabel}>Scans</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{freshCount}</Text>
          <Text style={styles.statLabel}>Fresh</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{spoiledCount}</Text>
          <Text style={styles.statLabel}>Spoiled</Text>
        </View>
      </View>

      {/* Live NH3 */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>🌬️ Live NH₃ Value</Text>
        <Text style={styles.liveValue}>{liveNh3} ppm</Text>
      </View>

      {/* Last Sensor */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>📡 Last Sensor Scan</Text>
        {lastSensor ? (
          <Text>
            Food: {lastSensor.food} | Status: {lastSensor.status} | NH₃: {lastSensor.nh3} ppm
          </Text>
        ) : (
          <Text>No sensor scans yet</Text>
        )}
      </View>

      {/* Last Image */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>📷 Last Image Scan</Text>
        {lastImage ? (
          <Text>
            Food: {lastImage.food} | Status: {lastImage.status}
          </Text>
        ) : (
          <Text>No image scans yet</Text>
        )}
      </View>

      {/* Recent Checks */}
      <Text style={styles.sectionTitle}>📝 Recent Checks</Text>
      <FlatList
        data={scans}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View
            style={[
              styles.checkItem,
              item.status === "Fresh" ? styles.fresh : styles.spoiled,
            ]}
          >
            <Text style={styles.checkFood}>{item.food}</Text>
            <Text style={styles.checkStatus}>{item.status}</Text>
            <Text style={styles.checkDate}>{item.date}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc", padding: 20 },
  header: { fontSize: 28, fontWeight: "800", marginBottom: 4 },
  subheader: { fontSize: 16, color: "#64748b", marginBottom: 20 },
  statsContainer: { flexDirection: "row", justifyContent: "space-between", marginBottom: 20 },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 5,
    alignItems: "center",
  },
  statNumber: { fontSize: 22, fontWeight: "700", color: "#2563eb" },
  statLabel: { fontSize: 12, color: "#64748b", marginTop: 4 },
  sectionCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", marginBottom: 6 },
  liveValue: { fontSize: 20, fontWeight: "700", color: "#dc2626" },
  checkItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
  },
  fresh: { backgroundColor: "#dcfce7" },
  spoiled: { backgroundColor: "#fee2e2" },
  checkFood: { fontSize: 16, fontWeight: "600" },
  checkStatus: { fontSize: 14, fontWeight: "700" },
  checkDate: { fontSize: 12, color: "#6b7280" },
});
