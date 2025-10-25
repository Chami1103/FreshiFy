// app/(tabs)/Detection.tsx
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Switch,
  Alert,
  Animated as RNAnimated,
  ScrollView,
} from "react-native";
import Animated, { FadeInUp, FadeOutDown, Layout } from "react-native-reanimated";
import * as ImagePicker from "expo-image-picker";
import axios from "axios";
import LottieView from "lottie-react-native";
import { LinearGradient } from "expo-linear-gradient";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { Ionicons } from "@expo/vector-icons";
import MaskedView from "@react-native-masked-view/masked-view";
import { useNavigation } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { useHideOnScroll } from "@/hooks/useHideOnScroll";
import HeaderButtons from "../detection/HeaderButtons";
import { SENSOR_BACKEND, IMAGE_BACKEND } from "@/constants/config";
import { useTheme } from "@/context/ThemeContext";

type LiveResp = { nh3: number | null; createdAt: string | null };
type PredictImageResult = {
  Fruit: string;
  Status: string;
  DateTime: string;
  File: string;
  ImageURL: string;
  Source: "upload" | "capture";
};
type PredictSensorResp = {
  Food: string;
  Status: string;
  Gas: string;
  NH3: number;
  RGB: number[];
  DateTime: string;
  mode: "live" | "check";
};

const STATUS_COLORS = {
  fresh: "#22C55E",
  spoiled: "#EF4444",
  warning: "#FACC15",
} as const;

// ✅ Toast Component
function Toast({ visible, success, message, onHide }: any) {
  const fadeAnim = useRef(new RNAnimated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      RNAnimated.timing(fadeAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }).start(() => {
        setTimeout(() => {
          RNAnimated.timing(fadeAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }).start(onHide);
        }, 2000);
      });
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <RNAnimated.View
      style={[
        styles.toast,
        { opacity: fadeAnim, backgroundColor: success ? "#DCFCE7" : "#FEE2E2" },
      ]}
    >
      <Text style={{ fontSize: 20 }}>{success ? "🌿" : "😞"}</Text>
      <Text
        style={[
          styles.toastText,
          { color: success ? "#065F46" : "#991B1B" },
        ]}
      >
        {message}
      </Text>
    </RNAnimated.View>
  );
}

// ✅ Main Component
export default function DetectionScreen() {
  const navigation = useNavigation();
  const { onScroll } = useHideOnScroll();
  const { theme, scheme } = useTheme();

  const gradientColors =
    scheme === "dark" ? ["#34D399", "#6EE7B7"] : ["#10B981", "lightgreen"];

  const [liveOn, setLiveOn] = useState(true);
  const [liveNH3, setLiveNH3] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<PredictImageResult[]>([]);
  const [sensorResult, setSensorResult] = useState<PredictSensorResp | null>(null);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastSuccess, setToastSuccess] = useState(true);
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  const showToast = (msg: string, ok: boolean) => {
    setToastMessage(msg);
    setToastSuccess(ok);
    setToastVisible(true);
  };

  // Navigation Header
  useEffect(() => {
    navigation.setOptions({
      headerStyle: { backgroundColor: theme.card },
      headerTintColor: theme.text,
      headerTitle: "",
      headerLeft: () => (
        <View style={styles.logoContainer}>
          <Ionicons name="leaf" size={26} color={theme.tint} style={{ marginRight: 6 }} />
          <MaskedView maskElement={<Text style={styles.logoText}>FreshiFy</Text>}>
            <LinearGradient
              colors={gradientColors as [string, string]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={[styles.logoText, { opacity: 0 }]}>FreshiFy</Text>
            </LinearGradient>
          </MaskedView>
        </View>
      ),
      headerRight: () => <HeaderButtons />,
    });
  }, [navigation, theme]);

  // Live Polling
  useEffect(() => {
    if (liveOn) startLivePolling();
    else stopLivePolling();
    return stopLivePolling;
  }, [liveOn]);

  const startLivePolling = () => {
    stopLivePolling();
    pollRef.current = setInterval(async () => {
      try {
        const { data } = await axios.get<LiveResp>(`${SENSOR_BACKEND}/live-nh3`);
        if (data?.nh3 != null) setLiveNH3(Number(data.nh3));
      } catch {}
    }, 5000);
  };
  const stopLivePolling = () => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  };

  // Image Picker
  const pickImages = async (from: "upload" | "capture") => {
    const options: ImagePicker.ImagePickerOptions = {
      allowsEditing: false,
      quality: 0.8,
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
    };
    const picked =
      from === "capture"
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);

    if ((picked as any).canceled) return [];
    const assets = (picked as any).assets || [];

    if (assets.length === 0) {
      Alert.alert("No image selected", "Please select at least 1 image.");
      return [];
    }
    if (assets.length > 4) {
      Alert.alert("Too many images", "Please select up to 4 images only.");
      return assets.slice(0, 4);
    }
    return assets;
  };

  const postImages = async (
    assets: ImagePicker.ImagePickerAsset[],
    source: "upload" | "capture"
  ) => {
    if (!assets.length) return;
    setBusy(true);
    setResults([]);
    try {
      const form = new FormData();
      for (const a of assets) {
        const name = (a.uri.split("/").pop() || `image_${Date.now()}.jpg`).replace(/\?.*$/, "");
        form.append("images", { uri: a.uri, name, type: "image/jpeg" } as any);
      }
      form.append("source", source);
      const { data } = await axios.post<{ results: PredictImageResult[] }>(
        `${IMAGE_BACKEND}/predict-image`,
        form,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      setResults(data.results || []);
      showToast("Image analyzed successfully 🌿", true);
    } catch {
      showToast("Failed to analyze image ❌", false);
    } finally {
      setBusy(false);
    }
  };

  const handleUploadImage = async () => postImages(await pickImages("upload"), "upload");
  const handleCaptureImage = async () => postImages(await pickImages("capture"), "capture");

  // Sensor Check
  const handleCheckSensor = async () => {
    setBusy(true);
    setSensorResult(null);
    try {
      const payload = { nh3: liveNH3 || 0, r: 120, g: 130, b: 140, c: 0, mode: "check" };
      const { data } = await axios.post<PredictSensorResp>(
        `${SENSOR_BACKEND}/predict-sensor`,
        payload
      );
      setSensorResult(data);
      showToast(`Sensor Checked: ${data.Status}`, true);
    } catch {
      showToast("Sensor check failed", false);
    } finally {
      setBusy(false);
    }
  };

  // Pill
  const StatusPill = ({ status }: { status: string }) => {
    const s = status.toLowerCase();
    const bg = STATUS_COLORS[s as keyof typeof STATUS_COLORS] || STATUS_COLORS.warning;
    return (
      <View style={[styles.pill, { backgroundColor: bg }]}>
        <Text style={{ color: "#fff", fontWeight: "800" }}>{status}</Text>
      </View>
    );
  };

  // Render
  return (
    <ScrollView
      style={[styles.root, { backgroundColor: theme.background }]}
      onScroll={onScroll}
      scrollEventThrottle={16}
    >
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <Toast
        visible={toastVisible}
        success={toastSuccess}
        message={toastMessage}
        onHide={() => setToastVisible(false)}
      />

      <View style={styles.container}>
        {/* Header */}
        <LinearGradient
          colors={gradientColors as [string, string]}
          style={[styles.headerCard, { borderColor: theme.border }]}
        >
          <View style={styles.headerRow}>
            <Text style={[styles.headerTitle, { color: theme.text }]}>🔍 Detection</Text>
            <View style={styles.liveSwitchWrap}>
              <Text style={[styles.liveLabel, { color: theme.subtext }]}>Live NH₃</Text>
              <Switch
                value={liveOn}
                onValueChange={setLiveOn}
                thumbColor={"#fff"}
                trackColor={{ true: theme.tint, false: "#ddd" }}
              />
            </View>
          </View>
          <Text style={[styles.liveValue, { color: theme.tint }]}>
            {liveNH3 != null ? `${liveNH3.toFixed(2)} ppm` : "—"}
          </Text>
          <Text style={[styles.hintText, { color: theme.subtext }]}>NH₃ auto-updates every 5s</Text>
        </LinearGradient>

        {/* Buttons */}
        <View style={[styles.row]}>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: theme.tint }]} onPress={handleCaptureImage}>
            <FontAwesome name="camera" size={18} color="#fff" style={{ marginRight: 8 }} />
            <Text style={{ color: "#fff", fontWeight: "700" }}>Capture Image</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: theme.card }]} onPress={handleUploadImage}>
            <FontAwesome name="upload" size={18} color={theme.text} style={{ marginRight: 8 }} />
            <Text style={{ color: theme.text, fontWeight: "700" }}>Upload Image</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: theme.tint, marginBottom: 12 }]}
          onPress={handleCheckSensor}
        >
          <FontAwesome name="microchip" size={18} color="#fff" style={{ marginRight: 8 }} />
          <Text style={{ color: "#fff", fontWeight: "700" }}>Check In Sensor</Text>
        </TouchableOpacity>

        {/* Results */}
        <View style={[styles.outputCard, { borderColor: theme.border }]}>
          {busy ? (
            <View style={styles.centerBox}>
              <LottieView
                source={require("@/assets/animations/processing.json")}
                autoPlay
                loop
                style={{ width: 180, height: 180 }}
              />
              <Text style={[styles.processingText, { color: theme.subtext }]}>Processing...</Text>
            </View>
          ) : sensorResult ? (
            <Animated.View
              entering={FadeInUp}
              style={[styles.previewCard, { backgroundColor: theme.card }]}
            >
              <Text style={[styles.previewTitle, { color: theme.text }]}>{sensorResult.Food}</Text>
              <StatusPill status={sensorResult.Status} />
              <Text style={[styles.previewTime, { color: theme.subtext }]}>{sensorResult.DateTime}</Text>
            </Animated.View>
          ) : (
            <Text style={[styles.subtext, { color: theme.subtext }]}>
              No output yet — run a scan or sensor check.
            </Text>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

// ✅ Styles
const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { flex: 1, padding: 16 },
  logoContainer: { flexDirection: "row", alignItems: "center", marginLeft: 10 },
  logoText: { fontSize: 22, fontWeight: "900", letterSpacing: 0.5 },
  headerTitle: { fontSize: 22, fontWeight: "900" },
  liveLabel: { fontWeight: "700" },
  liveSwitchWrap: { flexDirection: "row", alignItems: "center", gap: 8 },
  headerCard: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 14 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  liveValue: { fontSize: 32, fontWeight: "900", marginTop: 6 },
  hintText: { marginTop: 4, fontSize: 12 },
  row: { flexDirection: "row", gap: 12, marginBottom: 12 },
  actionBtn: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 12 },
  outputCard: { borderWidth: 1, borderRadius: 16, padding: 12 },
  subtext: { textAlign: "center", fontSize: 12 },
  centerBox: { justifyContent: "center", alignItems: "center", height: 160 },
  processingText: { marginTop: 8, fontWeight: "700" },
  previewCard: {
    borderRadius: 16,
    padding: 10,
    marginBottom: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  previewImage: {
    width: "100%",
    height: 120,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  previewTitle: { marginTop: 6, fontWeight: "800", fontSize: 16 },
  previewTime: { marginTop: 4, fontSize: 11 },
  pill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, marginTop: 4 },
  toast: {
    position: "absolute",
    top: 50,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  toastText: { fontWeight: "600", fontSize: 14, marginLeft: 8 },
});
