import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Switch,
} from "react-native";
import * as RNAnimated from "react-native";
import Animated from "react-native-reanimated";
import * as ImagePicker from "expo-image-picker";
import axios from "axios";
import LottieView from "lottie-react-native";
import { LinearGradient } from "expo-linear-gradient";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { Ionicons } from "@expo/vector-icons";
import MaskedView from "@react-native-masked-view/masked-view";
import { useNavigation } from "expo-router";
import { StatusBar } from "expo-status-bar";

import Colors from "@/constants/Colors";
import { useScans } from "@/context/ScanContext";
import HeaderButtons from "../detection/HeaderButtons";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";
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

// Toast Component
function Toast({ visible, success, message, onHide }: any) {
  const slideAnim = useRef(new RNAnimated.Animated.Value(-100)).current;
  useEffect(() => {
    if (visible) {
      RNAnimated.Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
      const timer = setTimeout(() => {
        RNAnimated.Animated.timing(slideAnim, {
          toValue: -100,
          duration: 300,
          useNativeDriver: true,
        }).start(onHide);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [visible]);

  if (!visible) return null;
  return (
    <RNAnimated.Animated.View
      style={[
        toastStyles.toast,
        {
          transform: [{ translateY: slideAnim }],
          backgroundColor: success ? "#D1FAE5" : "#FEE2E2",
        },
      ]}
    >
      {success ? (
        <Ionicons name="leaf" size={20} color="#10B981" style={{ marginRight: 8 }} />
      ) : (
        <Text style={{ fontSize: 20, marginRight: 8 }}>😞</Text>
      )}
      <Text style={[toastStyles.text, { color: success ? "#065F46" : "#991B1B" }]}>
        {message}
      </Text>
    </RNAnimated.Animated.View>
  );
}
const toastStyles = StyleSheet.create({
  toast: {
    flexDirection: "row",
    alignItems: "center",
    position: "absolute",
    top: 50,
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  text: { fontWeight: "600", fontSize: 14 },
});

export default function DetectionScreen() {
  const navigation = useNavigation();
  const { addScan } = useScans();
  const { onScroll } = useHideOnScroll();
  const { theme } = useTheme();

  const gradientColors =
    theme.name === "dark"
      ? (["#34D399", "#6EE7B7"] as const)
      : (["#10B981", "lightgreen"] as const);

  const [liveOn, setLiveOn] = useState(true);
  const [liveNH3, setLiveNH3] = useState<number | null>(null);
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<PredictImageResult[]>([]);
  const [sensorResult, setSensorResult] = useState<PredictSensorResp | null>(null);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastSuccess, setToastSuccess] = useState(true);

  const showToast = (msg: string, ok: boolean) => {
    setToastMessage(msg);
    setToastSuccess(ok);
    setToastVisible(true);
  };

  useEffect(() => {
    navigation.setOptions({
      headerStyle: { backgroundColor: theme.card },
      headerTintColor: theme.text,
      headerTitle: "",
      headerLeft: () => (
        <View style={styles.logoContainer}>
          <Ionicons name="leaf" size={26} color={theme.tint} style={{ marginRight: 6 }} />
          <MaskedView maskElement={<Text style={styles.logoText}>FreshiFy</Text>}>
            <LinearGradient colors={gradientColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <Text style={[styles.logoText, { opacity: 0 }]}>FreshiFy</Text>
            </LinearGradient>
          </MaskedView>
        </View>
      ),
      headerRight: () => <HeaderButtons />,
    });
  }, [navigation, theme, gradientColors]);

  // ---- Live NH3 Polling ----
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

  // ---- Image Picker ----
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
    return (picked as any).assets?.slice(0, 4) || [];
  };

  const postImages = async (assets: ImagePicker.ImagePickerAsset[], source: "upload" | "capture") => {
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
      const { data } = await axios.post<{ count: number; results: PredictImageResult[] }>(
        `${IMAGE_BACKEND}/predict-image`,
        form,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      setResults(data.results || []);
      showToast("Image analyzed", true);
    } catch {
      showToast("Failed, try again", false);
    } finally {
      setBusy(false);
    }
  };

  const handleUploadImage = async () => postImages(await pickImages("upload"), "upload");
  const handleCaptureImage = async () => postImages(await pickImages("capture"), "capture");

  // ---- NEW: Check In Sensor ----
  const handleCheckSensor = async () => {
    setBusy(true);
    setSensorResult(null);
    try {
      const payload = {
        nh3: liveNH3 || 0,
        r: 120,
        g: 130,
        b: 140,
        c: 0,
        mode: "check",
      };
      const { data } = await axios.post<PredictSensorResp>(`${SENSOR_BACKEND}/predict-sensor`, payload);
      setSensorResult(data);
      showToast(`Sensor Checked: ${data.Status}`, true);
    } catch {
      showToast("Sensor check failed", false);
    } finally {
      setBusy(false);
    }
  };

  // ---- Status Pill ----
  const StatusPill = ({ status }: { status: string }) => {
    const s = status.toLowerCase();
    const bg = STATUS_COLORS[s as keyof typeof STATUS_COLORS] || STATUS_COLORS.warning;
    return (
      <View style={[styles.pill, { backgroundColor: bg }]}>
        <Text style={{ color: "#fff", fontWeight: "800" }}>{status}</Text>
      </View>
    );
  };

  const ActionButton = ({
    icon,
    label,
    onPress,
    primary,
    disabled,
  }: {
    icon: React.ComponentProps<typeof FontAwesome>["name"];
    label: string;
    onPress: () => void;
    primary?: boolean;
    disabled?: boolean;
  }) => (
    <TouchableOpacity
      style={[
        styles.actionBtn,
        primary ? styles.actionBtnPrimary : styles.actionBtnSecondary,
        disabled && styles.actionBtnDisabled,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
    >
      <FontAwesome
        name={icon}
        size={18}
        color={primary ? "#fff" : Colors.light.text}
        style={{ marginRight: 8 }}
      />
      <Text style={[styles.actionText, primary ? { color: "#fff" } : { color: Colors.light.text }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <Animated.ScrollView
      style={[styles.root, { backgroundColor: Colors.light.background }]}
      onScroll={onScroll}
      scrollEventThrottle={16}
    >
      <StatusBar hidden animated hideTransitionAnimation="fade" />
      <Toast
        visible={toastVisible}
        success={toastSuccess}
        message={toastMessage}
        onHide={() => setToastVisible(false)}
      />

      <View style={styles.container}>
        <LinearGradient colors={["#EEF2FF", "#FFFFFF"]} style={styles.headerCard}>
          <View style={styles.headerRow}>
            <Text style={styles.headerTitle}>🔍 Detection</Text>
            <View style={styles.liveSwitchWrap}>
              <Text style={styles.liveLabel}>Live NH₃</Text>
              <Switch
                value={liveOn}
                onValueChange={(v) => setLiveOn(v)}
                thumbColor={"#fff"}
                trackColor={{ true: Colors.light.tint, false: "#ddd" }}
              />
            </View>
          </View>
          <Text style={styles.liveValue}>{liveNH3 != null ? `${liveNH3.toFixed(2)} ppm` : "—"}</Text>
          <Text style={styles.hintText}>NH₃ auto-updates every 5s</Text>
        </LinearGradient>

        <Text style={styles.sectionTitle}>⚙️ Actions</Text>
        <View style={styles.row}>
          <ActionButton icon="camera" label="Capture Image" onPress={handleCaptureImage} primary disabled={busy} />
          <ActionButton icon="upload" label="Upload Image" onPress={handleUploadImage} disabled={busy} />
        </View>

        <View style={styles.row}>
          <ActionButton
            icon="microchip"
            label="Check In Sensor"
            onPress={handleCheckSensor}
            primary
            disabled={busy}
          />
        </View>

        <Text style={styles.sectionTitle}>🧾 Results</Text>
        <View style={styles.outputCard}>
          {busy ? (
            <View style={styles.centerBox}>
              <LottieView
                source={require("@/assets/animations/processing.json")}
                autoPlay
                loop
                style={{ width: 180, height: 180 }}
              />
              <Text style={styles.processingText}>Processing...</Text>
            </View>
          ) : sensorResult ? (
            <View style={styles.previewCard}>
              <Text style={styles.previewTitle}>{sensorResult.Food}</Text>
              <StatusPill status={sensorResult.Status} />
              <Text style={styles.previewTime}>{sensorResult.DateTime}</Text>
              <Text style={styles.previewTime}>NH₃: {sensorResult.NH3.toFixed(2)} ppm</Text>
            </View>
          ) : results.length > 0 ? (
            <View style={styles.previewGrid}>
              {results.map((r, i) => (
                <View key={i} style={styles.previewCard}>
                  <Image source={{ uri: r.ImageURL }} style={styles.previewImage} />
                  <Text style={styles.previewTitle}>{r.Fruit}</Text>
                  <StatusPill status={r.Status} />
                  <Text style={styles.previewTime}>{r.DateTime}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.subtext}>No output yet — run a scan or sensor check.</Text>
          )}
        </View>
      </View>
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { flex: 1, padding: 16 },
  logoContainer: { flexDirection: "row", alignItems: "center", marginLeft: 10 },
  logoText: { fontSize: 22, fontWeight: "900", letterSpacing: 0.5 },

  headerCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 14,
  },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  headerTitle: { fontSize: 22, fontWeight: "900", color: Colors.light.text },
  liveSwitchWrap: { flexDirection: "row", alignItems: "center", gap: 8 },
  liveLabel: { fontWeight: "700", color: Colors.light.subtext },
  liveValue: { fontSize: 32, fontWeight: "900", color: Colors.light.tint, marginTop: 6 },
  hintText: { color: Colors.light.subtext, marginTop: 4, fontSize: 12 },

  sectionTitle: { marginTop: 8, marginBottom: 8, fontSize: 16, fontWeight: "800", color: Colors.light.text },
  row: { flexDirection: "row", gap: 12, marginBottom: 12 },

  actionBtn: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 12 },
  actionBtnPrimary: { backgroundColor: Colors.light.tint },
  actionBtnSecondary: { backgroundColor: "#F3F4F6" },
  actionBtnDisabled: { opacity: 0.5 },
  actionText: { fontWeight: "700" },

  outputCard: { borderWidth: 1, borderColor: "#E5E7EB", borderRadius: 16, padding: 12 },
  subtext: { textAlign: "center", fontSize: 12, color: Colors.light.subtext },
  centerBox: { justifyContent: "center", alignItems: "center", height: 160 },
  processingText: { marginTop: 8, fontWeight: "700", color: Colors.light.subtext },

  previewGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  previewCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 10,
    marginBottom: 12,
    width: "48%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  previewImage: { width: "100%", height: 120, borderRadius: 12, borderWidth: 1, borderColor: "#E5E7EB" },
  previewTitle: { marginTop: 6, fontWeight: "800", fontSize: 16, color: Colors.light.text },
  previewTime: { marginTop: 4, fontSize: 11, color: Colors.light.subtext },
  pill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, marginTop: 4 },
});
