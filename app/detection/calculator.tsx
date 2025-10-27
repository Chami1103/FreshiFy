//E:\Freshify\FreshiFy_Mobile_App_frontend\app\detection\calculator.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Animated,
  Easing,
  ToastAndroid,
  Platform,
  Alert,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import { SENSOR_BACKEND, IMAGE_BACKEND, CALC_API_BASE } from "@/constants/config";

type FoodItem = { emoji: string; name: string };

// ✅ Emoji foods (single-select)
const FOODS: FoodItem[] = [
  { emoji: "🍎", name: "Apple" },
  { emoji: "🍌", name: "Banana" },
  { emoji: "🍅", name: "Tomato" },
  { emoji: "🫑", name: "Bell Pepper" },
  { emoji: "🍈", name: "Bittergourd" },
  { emoji: "🥕", name: "Carrot" },
];

// 👉 Change this to your deployed API base if needed
const API_BASE = CALC_API_BASE;


export default function CostCalculatorScreen() {
  // Steps: 1 = Food, 2 = Value, 3 = Date
  const [step, setStep] = useState(1);

  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [value, setValue] = useState<string>(""); // INT string
  const [date, setDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [loadingSummary, setLoadingSummary] = useState(false);
  const [summary, setSummary] = useState<any>(null);

  // Animated title
  const titleAnim = useRef(new Animated.Value(0)).current;
  // Progress bar animation
  const progressAnim = useRef(new Animated.Value(0)).current;

  const progress = useMemo(() => step / 3, [step]); // 0..1

  useEffect(() => {
    Animated.timing(titleAnim, {
      toValue: 1,
      duration: 1200,
      easing: Easing.bounce,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 300,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [progress]);

  useEffect(() => {
    fetchSummary();
  }, []);

  const showToast = (msg: string) => {
    if (Platform.OS === "android") ToastAndroid.show(msg, ToastAndroid.SHORT);
    else Alert.alert(msg);
  };

  const validateStep = () => {
    if (step === 1 && !selectedFood) {
      showToast("Please select a food.");
      return false;
    }
    if (step === 2 && (!value || !/^\d+$/.test(value))) {
      showToast("Please enter a valid integer value.");
      return false;
    }
    return true;
  };

  const next = () => {
    if (!validateStep()) return;
    if (step < 3) setStep(step + 1);
  };
  const back = () => setStep((s) => Math.max(1, s - 1));

  const save = async () => {
    if (!selectedFood || !/^\d+$/.test(value)) {
      return showToast("Please complete all fields.");
    }
    try {
      const payload = {
        user: "chamika",
        food: selectedFood.name,
        value: Number(value),
        date: date.toISOString(),
        kind: "entry",
      };
      const res = await fetch(`${API_BASE}/api/records`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!json.ok) throw new Error("Failed to save");
      showToast("Saved Successfully ✅");
      // Refresh summary
      await fetchSummary();
      // Reset only the value (keep food for future quick add)
      setValue("");
    } catch (e) {
      console.error(e);
      showToast("Save failed");
    }
  };

  const addBonus = async () => {
    // Ask for integer value using a simple prompt-like flow
    // If you have a custom modal, replace with it.
    const bonusString = await promptNumber("Enter bonus amount (INT)");
    if (!bonusString) return;
    if (!/^\d+$/.test(bonusString)) {
      return showToast("Please enter a valid integer.");
    }
    if (!selectedFood) {
      return showToast("Select a food before adding bonus.");
    }
    try {
      const payload = {
        user: "chamika",
        food: selectedFood.name,
        value: Number(bonusString),
        date: new Date().toISOString(), // bonus can be “now”
        kind: "bonus",
      };
      const res = await fetch(`${API_BASE}/api/records`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!json.ok) throw new Error("Failed to save bonus");
      showToast("Saved Successfully ✅");
      await fetchSummary();
    } catch (e) {
      console.error(e);
      showToast("Bonus save failed");
    }
  };

  const fetchSummary = async () => {
    try {
      setLoadingSummary(true);
      const res = await fetch(`${API_BASE}/api/summary?user=chamika`);
      const json = await res.json();
      setSummary(json);
    } catch (e) {
      console.error(e);
      showToast("Failed to load summary");
    } finally {
      setLoadingSummary(false);
    }
  };

  // Tiny helper to simulate a prompt in RN
  const promptNumber = (title: string) =>
    new Promise<string | null>((resolve) => {
      if (Platform.OS === "ios") {
        Alert.prompt(
          title,
          undefined,
          [
            { text: "Cancel", style: "cancel", onPress: () => resolve(null) },
            {
              text: "OK",
              onPress: (text: any) => resolve(text ?? null),
            },
          ],
          "plain-text"
        );
      } else {
        // Android: simple fallback with a modal-like input is recommended.
        // For brevity, use a quick single-field overlay:
        // You can replace with react-native-dialog or your own modal.
        // Here we use a temporary Alert and ask user to enter from Step 2 field.
        Alert.alert(
          title,
          "Enter the bonus amount in the value field, then press OK.",
          [
            { text: "Cancel", style: "cancel", onPress: () => resolve(null) },
            {
              text: "OK",
              onPress: () => resolve(value || null),
            },
          ]
        );
      }
    });

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* 🪄 Animated Title */}
        <Animated.Text
          style={[
            styles.title,
            {
              transform: [
                {
                  scale: titleAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.8, 1],
                  }),
                },
              ],
            },
          ]}
        >
          💸 Don’t worry, I will give bill end of month
        </Animated.Text>

        {/* 📊 Stepper with animated progress bar */}
        <View style={styles.stepperWrap}>
          <View style={styles.progressBg}>
            <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
          </View>
          <View style={styles.stepLabels}>
            <Text style={[styles.stepLabel, step >= 1 && styles.stepActive]}>Select</Text>
            <Text style={[styles.stepLabel, step >= 2 && styles.stepActive]}>Value</Text>
            <Text style={[styles.stepLabel, step >= 3 && styles.stepActive]}>Date</Text>
          </View>
        </View>

        {/* 📍 Step content */}
        {step === 1 && (
          <View style={styles.foodContainer}>
            {FOODS.map((food) => (
              <TouchableOpacity
                key={food.name}
                style={[
                  styles.foodButton,
                  selectedFood?.name === food.name && styles.selectedFood,
                ]}
                onPress={() => setSelectedFood(food)}
              >
                <Text style={styles.foodEmoji}>{food.emoji}</Text>
                <Text style={styles.foodLabel}>{food.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {step === 2 && (
          <View>
            <Text style={styles.label}>Enter value (INT):</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., 500"
              keyboardType="number-pad"
              value={value}
              onChangeText={(t) => {
                // keep only digits
                const cleaned = t.replace(/[^\d]/g, "");
                setValue(cleaned);
              }}
            />
          </View>
        )}

        {step === 3 && (
          <View style={styles.dateContainer}>
            <TouchableOpacity onPress={() => setShowDatePicker(true)}>
              <Text style={styles.dateText}>📆 {date.toDateString()}</Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={date}
                mode="date"
                display="default"
                onChange={(_e, selected) => {
                  setShowDatePicker(false);
                  if (selected) setDate(selected);
                }}
              />
            )}
          </View>
        )}

        {/* 🧮 Action row */}
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.navBtn} onPress={back} disabled={step === 1}>
            <Text style={styles.navText}>{step === 1 ? " " : "⬅ Back"}</Text>
          </TouchableOpacity>

          {step < 3 ? (
            <TouchableOpacity style={styles.nextButton} onPress={next}>
              <Text style={styles.nextButtonText}>Next ➡</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.saveButton} onPress={save}>
              <Ionicons name="calculator" size={22} color="#fff" />
              <Text style={styles.saveButtonText}>Cal & Save</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* 🎁 Bonus button */}
        <TouchableOpacity style={styles.bonusButton} onPress={addBonus}>
          <Text style={styles.bonusText}>➕ Add Bonus</Text>
        </TouchableOpacity>

        {/* 📦 Latest Updated Bill (summary card) */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Latest Updated Bill</Text>
          {loadingSummary ? (
            <ActivityIndicator />
          ) : summary?.ok ? (
            <>
              <Row label="Selected Food" value={summary.latestFood ?? "—"} />
              <Row
                label="Current Total cost"
                value={`Rs. ${(summary.currentTotalCost ?? 0).toLocaleString()}`}
              />
              <Row
                label="Total Bonus"
                value={`Rs. ${(summary.totalBonus ?? 0).toLocaleString()}`}
              />
              <Row
                label="Net Amount"
                value={`Rs. ${(summary.netAmount ?? 0).toLocaleString()}`}
              />
              <Row
                label="Last updated date"
                value={
                  summary.lastUpdatedDate
                    ? new Date(summary.lastUpdatedDate).toDateString()
                    : "—"
                }
              />
              <Row
                label="Month start date"
                value={
                  summary.monthStartDate
                    ? new Date(summary.monthStartDate).toDateString()
                    : "—"
                }
              />
              <Row
                label="Bill printed"
                value={
                  summary.billPrintedDate
                    ? new Date(summary.billPrintedDate).toDateString()
                    : "—"
                }
              />
              <Row
                label="Remaining days for month end"
                value={summary.remainingDays ?? "—"}
              />
            </>
          ) : (
            <Text style={{ color: "#ef4444" }}>No data yet.</Text>
          )}
        </View>

        {/* 📝 Example scenario hint */}
        <View style={styles.exampleCard}>
          <Text style={styles.exampleTitle}>Example</Text>
          <Text style={styles.exampleText}>🍌</Text>
          <Text style={styles.exampleText}>2025.10.01</Text>
          <Text style={styles.exampleText}>500 — didn’t press Cal & Save (not saved)</Text>
          <Text style={styles.exampleText}>100 — pressed Bonus (saved)</Text>
          <Text style={styles.exampleText}>Both entries & bonuses are saved separately.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Small row component
const Row = ({ label, value }: { label: string; value: string | number }) => (
  <View style={styles.row}>
    <Text style={styles.rowLabel}>{label}</Text>
    <Text style={styles.rowValue}>{String(value)}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f8fafc" },
  title: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 16,
    color: "#2563eb",
  },
  stepperWrap: { marginBottom: 16 },
  progressBg: {
    height: 8,
    backgroundColor: "#e2e8f0",
    borderRadius: 8,
    overflow: "hidden",
  },
  progressFill: { height: 8, backgroundColor: "#2563eb" },
  stepLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  stepLabel: { fontSize: 12, color: "#94a3b8" },
  stepActive: { color: "#2563eb", fontWeight: "700" },
  foodContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginBottom: 10,
  },
  foodButton: {
    alignItems: "center",
    padding: 12,
    margin: 6,
    borderRadius: 16,
    backgroundColor: "#e2e8f0",
    width: 92,
  },
  selectedFood: { backgroundColor: "#2563eb" },
  foodEmoji: { fontSize: 34 },
  foodLabel: { marginTop: 4, fontSize: 13, color: "#1e293b", fontWeight: "600" },
  label: { marginBottom: 6, color: "#475569", fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderColor: "#94a3b8",
    borderRadius: 12,
    padding: 14,
    fontSize: 18,
    marginBottom: 12,
    backgroundColor: "#fff",
  },
  dateContainer: { alignItems: "center", marginVertical: 12 },
  dateText: { fontSize: 18, color: "#2563eb", fontWeight: "600" },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    marginTop: 8,
  },
  navBtn: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: "#e2e8f0",
    minWidth: 110,
  },
  navText: { textAlign: "center", fontWeight: "700", color: "#334155" },
  nextButton: {
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    minWidth: 110,
  },
  nextButtonText: { color: "#fff", fontWeight: "700", textAlign: "center" },
  saveButton: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    minWidth: 140,
    justifyContent: "center",
  },
  saveButtonText: { color: "#fff", fontWeight: "700" },
  bonusButton: {
    marginTop: 10,
    backgroundColor: "#0ea5e9",
    paddingVertical: 12,
    borderRadius: 10,
  },
  bonusText: { color: "#fff", fontWeight: "700", textAlign: "center" },
  summaryCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  summaryTitle: { fontSize: 18, fontWeight: "800", marginBottom: 10, color: "#0f172a" },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  rowLabel: { color: "#475569", fontWeight: "600" },
  rowValue: { color: "#111827", fontWeight: "700" },
  exampleCard: {
    backgroundColor: "#eef2ff",
    borderRadius: 12,
    padding: 12,
    marginTop: 14,
  },
  exampleTitle: { fontWeight: "800", color: "#3730a3", marginBottom: 6 },
  exampleText: { color: "#312e81" },
});
