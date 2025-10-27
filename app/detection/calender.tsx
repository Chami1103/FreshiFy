//E:\Freshify\FreshiFy_Mobile_App_frontend\app\detection\calender.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  FlatList,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Calendar } from "react-native-calendars";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import * as Notifications from "expo-notifications";
import { parseISO, addDays } from "date-fns"; // ✅ Correct for date-fns v3

import { useTheme } from "@/context/ThemeContext";
import {
  CALENDAR_ADD_API,
  CALENDAR_LIST_API,
  CALENDAR_DELETE_API,
} from "@/constants/config";

// -------------------- Types --------------------
type CalendarEvent = {
  id: string;
  title: string;
  start: string;
  end?: string;
  notes?: string;
};

// -------------------- Component --------------------
export default function CalendarScreen() {
  const { theme } = useTheme();
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [markedDates, setMarkedDates] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);

  // -------------------- Notifications Setup --------------------
  useEffect(() => {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });
    fetchEvents();
  }, []);

  // -------------------- Fetch Events --------------------
  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await axios.get(CALENDAR_LIST_API);
      const data: CalendarEvent[] = res.data || [];
      setEvents(data);
      markCalendar(data);
    } catch (err) {
      console.error("Calendar fetch error:", err);
      Alert.alert("Error", "Unable to load calendar events.");
    } finally {
      setLoading(false);
    }
  };

  // -------------------- Mark Calendar --------------------
  const markCalendar = (data: CalendarEvent[]) => {
    const marks: Record<string, any> = {};
    data.forEach((ev) => {
      const date = ev.start.split("T")[0];
      marks[date] = { marked: true, dotColor: theme.tint };
    });
    setMarkedDates(marks);
  };

  // -------------------- Add Event --------------------
  const handleAddEvent = async () => {
    if (!title || !selectedDate) {
      Alert.alert("Missing Info", "Please provide a title and date.");
      return;
    }
    setSaving(true);
    try {
      const payload = { title, start: selectedDate, notes };
      const res = await axios.post(CALENDAR_ADD_API, payload);

      if (res.data?.id || res.data?.ok) {
        const newEvent: CalendarEvent = { id: res.data.id, ...payload };
        const updated = [newEvent, ...events];
        setEvents(updated);
        markCalendar(updated);
        scheduleExpiryNotification(newEvent);

        Alert.alert("✅ Added", `"${title}" saved to your calendar.`);
        setModalVisible(false);
        setTitle("");
        setNotes("");
      }
    } catch (err) {
      console.error("Add event error:", err);
      Alert.alert("Error", "Unable to add event.");
    } finally {
      setSaving(false);
    }
  };

  // -------------------- Delete Event --------------------
  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`${CALENDAR_DELETE_API}/${id}`);
      const updated = events.filter((ev) => ev.id !== id);
      setEvents(updated);
      markCalendar(updated);
    } catch (err) {
      Alert.alert("Error", "Unable to delete event.");
    }
  };

  // -------------------- Schedule Notification --------------------
  // -------------------- Schedule Notification --------------------



// remove import parseISO from "date-fns/parseISO";
// remove import { addDays } from "date-fns/addDays";

const scheduleExpiryNotification = async (event: CalendarEvent) => {
  try {
    const date = new Date(event.start);
    const notifyDate = new Date(date);
    notifyDate.setDate(date.getDate() - 1);

    const seconds = Math.max(
      5,
      Math.floor((notifyDate.getTime() - Date.now()) / 1000)
    );

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "📅 Reminder",
        body: `Event "${event.title}" is tomorrow!`,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds,
      },
    });
  } catch (err) {
    console.error("Notification error:", err);
  }
};



  // -------------------- Events Filter --------------------
  const eventsForDate = events.filter(
    (ev) => ev.start.split("T")[0] === selectedDate
  );

  // -------------------- UI --------------------
  return (
    <View style={styles.container}>
      <Calendar
        markedDates={{
          ...markedDates,
          ...(selectedDate
            ? {
                [selectedDate]: {
                  selected: true,
                  selectedColor: theme.tint,
                  marked: true,
                  dotColor: theme.tint,
                },
              }
            : {}),
        }}
        onDayPress={(day) => setSelectedDate(day.dateString)}
      />

      {loading ? (
        <ActivityIndicator size="large" color={theme.tint} style={{ marginTop: 20 }} />
      ) : (
        <>
          {selectedDate ? (
            <View style={styles.eventSection}>
              <Text style={styles.sectionTitle}>Events on {selectedDate}</Text>
              {eventsForDate.length > 0 ? (
                <FlatList
                  data={eventsForDate}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <View style={styles.eventItem}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.eventTitle}>{item.title}</Text>
                        {item.notes ? (
                          <Text style={styles.eventNotes}>{item.notes}</Text>
                        ) : null}
                      </View>
                      <TouchableOpacity
                        onPress={() => handleDelete(item.id)}
                        style={styles.deleteButton}
                      >
                        <Ionicons name="trash" size={20} color="red" />
                      </TouchableOpacity>
                    </View>
                  )}
                />
              ) : (
                <Text style={styles.noEvents}>No events on this day</Text>
              )}
            </View>
          ) : (
            <Text style={styles.noSelection}>Select a date to view items</Text>
          )}
        </>
      )}

      {/* Add Button */}
      <TouchableOpacity
        style={[styles.addButton, { backgroundColor: theme.tint }]}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="add" size={24} color="#fff" />
      </TouchableOpacity>

      {/* Add Event Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Add Calendar Event</Text>
            <TextInput
              style={styles.input}
              placeholder="Title"
              value={title}
              onChangeText={setTitle}
            />
            <TextInput
              style={[styles.input, { height: 60 }]}
              placeholder="Notes (optional)"
              value={notes}
              onChangeText={setNotes}
              multiline
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleAddEvent}
                disabled={saving}
              >
                <Text style={styles.saveText}>
                  {saving ? "Saving..." : "Save"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// -------------------- Styles --------------------
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc", padding: 10 },
  eventSection: { marginTop: 20 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
    color: "#1e293b",
  },
  eventItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 10,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  eventTitle: { fontSize: 16, fontWeight: "600" },
  eventNotes: { fontSize: 13, color: "#64748b" },
  deleteButton: { marginLeft: 10 },
  noEvents: { textAlign: "center", color: "#64748b", marginTop: 10 },
  noSelection: { textAlign: "center", color: "#94a3b8", marginTop: 20 },
  addButton: {
    position: "absolute",
    bottom: 25,
    right: 25,
    borderRadius: 30,
    padding: 15,
    elevation: 5,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalBox: { width: "90%", backgroundColor: "#fff", borderRadius: 15, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: "700", marginBottom: 15 },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  modalButtons: { flexDirection: "row", justifyContent: "space-between" },
  cancelButton: {
    backgroundColor: "#e2e8f0",
    borderRadius: 10,
    padding: 10,
    flex: 1,
    marginRight: 5,
    alignItems: "center",
  },
  cancelText: { color: "#1e293b" },
  saveButton: {
    backgroundColor: "#10b981",
    borderRadius: 10,
    padding: 10,
    flex: 1,
    marginLeft: 5,
    alignItems: "center",
  },
  saveText: { color: "#fff", fontWeight: "700" },
});
