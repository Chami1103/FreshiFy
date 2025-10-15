// app/(tabs)/Calendar.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Modal,
} from "react-native";
import { Calendar } from "react-native-calendars";
import { Ionicons } from "@expo/vector-icons";
import { Palettes } from "@/constants/Colors";

type FoodItem = {
  id: number;
  name: string;
  date: string;
  status: "Fresh" | "Near Expiry" | "Expired";
};

export default function CalendarScreen() {
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [markedDates, setMarkedDates] = useState<Record<string, any>>({});
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [foodData, setFoodData] = useState<FoodItem[]>([]);

  // Mock data (replace with backend)
  const data: FoodItem[] = [
    { id: 1, name: "Tomato", date: "2025-10-12", status: "Fresh" },
    { id: 2, name: "Banana", date: "2025-10-13", status: "Near Expiry" },
    { id: 3, name: "Fish Curry", date: "2025-10-14", status: "Expired" },
  ];

  useEffect(() => {
    const marked: Record<string, any> = {};
    data.forEach((item) => {
      marked[item.date] = {
        marked: true,
        dotColor:
          item.status === "Fresh"
            ? Palettes.light.statusFresh
            : item.status === "Near Expiry"
            ? Palettes.light.statusWarning
            : Palettes.light.statusSpoiled,
      };
    });
    setMarkedDates(marked);
  }, []);

  const handleDayPress = (day: any) => {
    setSelectedDate(day.dateString);
    const selectedItems = data.filter((item) => item.date === day.dateString);
    setFoodData(selectedItems);
    setModalVisible(true);
  };

  return (
    <View style={styles.container}>
      <Calendar
        markedDates={markedDates}
        onDayPress={handleDayPress}
        theme={{
          calendarBackground: Palettes.light.background,
          dayTextColor: Palettes.light.text,
          monthTextColor: Palettes.light.tint,
          arrowColor: Palettes.light.tint,
        }}
      />

      {/* Modal for food items on selected day */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Food on {selectedDate}</Text>
            <FlatList
              data={foodData}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <View style={styles.itemBox}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemStatus}>{item.status}</Text>
                </View>
              )}
              ListEmptyComponent={
                <Text style={styles.emptyText}>No food recorded</Text>
              }
            />
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Add Button */}
      <TouchableOpacity style={styles.addButton}>
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palettes.light.background },
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    width: "85%",
    backgroundColor: Palettes.light.card,
    borderRadius: 20,
    padding: 20,
  },
  modalTitle: {
    color: Palettes.light.text,
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  itemBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 5,
  },
  itemName: { color: Palettes.light.text },
  itemStatus: { color: Palettes.light.subtext },
  emptyText: {
    color: Palettes.light.subtext,
    textAlign: "center",
    marginTop: 10,
  },
  closeButton: {
    alignSelf: "center",
    marginTop: 15,
    backgroundColor: Palettes.light.tint,
    padding: 10,
    borderRadius: 50,
  },
  addButton: {
    position: "absolute",
    right: 20,
    bottom: 20,
    backgroundColor: Palettes.light.tint,
    borderRadius: 50,
    padding: 15,
  },
});

