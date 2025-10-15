// app/(tabs)/Detection.tsx

import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Switch,
} from "react-native";
import * as RNAnimated from "react-native"; // for Toast animation only
import Animated from "react-native-reanimated"; // for ScrollView
import * as ImagePicker from "expo-image-picker";
import axios from "axios";
import LottieView from "lottie-react-native";
import { LinearGradient } from "expo-linear-gradient";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { Ionicons } from "@expo/vector-icons";
import MaskedView from "@react-native-masked-view/masked-view";
import { useRouter, useNavigation } from "expo-router";
import { StatusBar } from "expo-status-bar";

import Colors from "@/constants/Colors";
import { useColorScheme } from "@/components/useColorScheme";
import { useScans } from "@/context/ScanContext";
import HeaderButtons from "../detection/HeaderButtons";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";

import { SENSOR_BACKEND, IMAGE_BACKEND } from "@/constants/config";

type LiveResp = { nh3: number | null; createdAt: string | null };
type PredictImageResult = {
  Fruit: string;
  Status: string;
  DateTime: string;
  File: string;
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

// --- local status colors for StatusPill ---
const STATUS_COLORS = {
  fresh: "#22C55E",   // green
  spoiled: "#EF4444", // red
  warning: "#FACC15", // yellow
} as const;

// Toast using RN's Animated (not Reanimated)
function Toast({
  visible,
  success,
  message,
  onHide,
}: {
  visible: boolean;
  success: boolean;
  message: string;
  onHide: () => void;
}) {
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
  const router = useRouter();
  const navigation = useNavigation();
  const { addScan } = useScans();
  const { onScroll } = useHideOnScroll();

  const colorScheme = useColorScheme();
  const theme = colorScheme === "dark" ? Colors.dark : Colors.light;
  const gradientColors =
    colorScheme === "dark" ? (["#34D399", "#6EE7B7"] as const) : (["#10B981", "lightgreen"] as const);

  const [liveOn, setLiveOn] = useState<boolean>(true);
  const [liveNH3, setLiveNH3] = useState<number | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [busy, setBusy] = useState<boolean>(false);
  const [results, setResults] = useState<Array<{ label: string; value: string }>>([]);
  const [phase, setPhase] = useState<"idle" | "image" | "capture" | "sensor">("idle");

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

  // live polling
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

  // --- ImagePicker cross-SDK compat shim ---
  const buildPickerOptions = (): ImagePicker.ImagePickerOptions => {
    const anyPicker = ImagePicker as any;
    const hasNew = !!anyPicker?.MediaType?.Images; // SDK 51+ style
    const mediaTypes = hasNew
      ? [anyPicker.MediaType.Images]
      : ImagePicker.MediaTypeOptions.Images;

    return {
      allowsEditing: false,
      quality: 0.8,
      mediaTypes: mediaTypes as any,
    };
  };

  const pickImages = async (from: "upload" | "capture") => {
    const options = buildPickerOptions();
    const picked =
      from === "capture"
        ? await ImagePicker.launchCameraAsync(options as any)
        : await ImagePicker.launchImageLibraryAsync(options as any);
    if ((picked as any).canceled) return [];
    return (picked as any).assets?.slice(0, 4) || [];
  };

  const postImages = async (assets: ImagePicker.ImagePickerAsset[], source: "upload" | "capture") => {
    if (!assets.length) return;
    setBusy(true);
    setResults([]);
    setPhase(source === "upload" ? "image" : "capture");
    try {
      const form = new FormData();
      for (const a of assets) {
        const uri = a.uri;
        const name = (uri.split("/").pop() || `image_${Date.now()}.jpg`).replace(/\?.*$/, "");
        form.append("images", { uri, name, type: "image/jpeg" } as any);
      }
      form.append("source", source);

      const { data } = await axios.post<{ count: number; results: PredictImageResult[] }>(
        `${IMAGE_BACKEND}/predict-image`,
        form,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      const rows = (data?.results || []).flatMap((r) => [
        { label: "Food", value: r.Fruit },
        { label: "Status", value: r.Status },
        { label: "Time", value: r.DateTime },
        { label: "File", value: r.File },
      ]);
      setResults(rows);
      showToast("Image analyzed", true);
    } catch (e) {
      showToast("Failed, try again", false);
    } finally {
      setBusy(false);
      setPhase("idle");
    }
  };

  const handleUploadImage = async () => {
    const assets = await pickImages("upload");
    await postImages(assets, "upload");
  };
  const handleCaptureImage = async () => {
    const assets = await pickImages("capture");
    await postImages(assets, "capture");
  };

  const getLatestRGBFromHistory = async (): Promise<number[]> => {
    try {
      const { data } = await axios.get<any[]>(`${SENSOR_BACKEND}/history?limit=10`);
      const sensor = (data || []).find((d) => d.type === "sensor" && Array.isArray(d.rgb));
      if (sensor?.rgb?.length === 3) return sensor.rgb.map((x: any) => Number(x));
    } catch {}
    return [0, 0, 0];
  };

  const getLatestNH3 = async (): Promise<number | null> => {
    try {
      const { data } = await axios.get<LiveResp>(`${SENSOR_BACKEND}/live-nh3`);
      if (data?.nh3 != null) return Number(data.nh3);
    } catch {}
    return null;
  };

  const handleCheckInSensor = async () => {
    setBusy(true);
    setResults([]);
    setPhase("sensor");
    try {
      const [nh3, rgb] = await Promise.all([getLatestNH3(), getLatestRGBFromHistory()]);
      if (nh3 == null) {
        Alert.alert("No Data", "No live NH₃ value yet. Wait a few seconds.");
        setBusy(false);
        setPhase("idle");
        return;
      }
      const body = { nh3, r: rgb[0], g: rgb[1], b: rgb[2], c: 0, mode: "check" };
      const { data } = await axios.post<PredictSensorResp>(`${SENSOR_BACKEND}/predict-sensor`, body);

      setResults([
        { label: "Food", value: data.Food },
        { label: "Status", value: data.Status },
        { label: "NH₃", value: String(data.NH3) },
        { label: "RGB", value: JSON.stringify(data.RGB) },
        { label: "Mode", value: data.mode },
        { label: "Time", value: data.DateTime },
      ]);

      addScan({
        id: `${data.DateTime}_check`,
        type: "sensor",
        food: data.Food,
        status: capitalize(data.Status),
        nh3: data.NH3,
        date: data.DateTime,
      });
      showToast("Successfully", true);
    } catch (e) {
      showToast("Failed, try again", false);
    } finally {
      setBusy(false);
      setPhase("idle");
    }
  };

  // --- StatusPill updated ---
  const StatusPill = ({ status }: { status: string }) => {
    const s = status.toLowerCase();
    const bg = STATUS_COLORS[s as keyof typeof STATUS_COLORS] || STATUS_COLORS.warning;
    return (
      <View style={[styles.pill, { backgroundColor: bg }]}>
        <Text style={{ color: "#fff", fontWeight: "800" }}>{capitalize(status)}</Text>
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

  const processingLabel =
    phase === "image"
      ? "Processing uploaded image…"
      : phase === "capture"
      ? "Analyzing captured photo…"
      : phase === "sensor"
      ? "Checking sensor data…"
      : "Processing…";

  return (
    <Animated.ScrollView
      style={[styles.root, { backgroundColor: Colors.light.background }]}
      onScroll={onScroll}
      scrollEventThrottle={16}
      bounces
      showsVerticalScrollIndicator={false}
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
          <ActionButton icon="microchip" label="Check In Sensor" onPress={handleCheckInSensor} primary disabled={busy} />
        </View>

        <Text style={styles.sectionTitle}>🧾 Output</Text>
        <View style={styles.outputCard}>
          {busy ? (
            <View style={styles.centerBox}>
              <LottieView
                source={require("@/assets/animations/processing.json")}
                autoPlay
                loop
                style={{ width: 180, height: 180 }}
              />
              <Text style={styles.processingText}>{processingLabel}</Text>
            </View>
          ) : results.length === 0 ? (
            <Text style={styles.subtext}>No output yet — run a scan to see results.</Text>
          ) : (
            <View accessibilityRole="list">
              {results.map((item, i) => (
                <View key={i}>
                  <View style={styles.resultRow}>
                    <Text style={styles.resultLabel}>{item.label}</Text>
                    {item.label.toLowerCase() === "status" ? (
                      <StatusPill status={item.value} />
                    ) : (
                      <Text style={styles.resultValue}>{item.value}</Text>
                    )}
                  </View>
                  {i < results.length - 1 && <View style={styles.sep} />}
                </View>
              ))}
            </View>
          )}
        </View>
      </View>
    </Animated.ScrollView>
  );
}

const capitalize = (s: string) =>
  s?.length ? s[0].toUpperCase() + s.slice(1).toLowerCase() : s;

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

  sectionTitle: { marginTop: 4, marginBottom: 8, fontSize: 16, fontWeight: "800", color:Colors.light.text },
row: { flexDirection: "row", gap: 12, marginBottom: 12, flexWrap: "wrap" },
actionBtn: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 12 },
actionBtnPrimary: { backgroundColor: Colors.light.tint },
actionBtnSecondary: { backgroundColor: "#F3F4F6" },
actionBtnDisabled: { opacity: 0.5 },
actionText: { fontWeight: "700" },

outputCard: { borderWidth: 1, borderColor: "#E5E7EB", borderRadius: 16, padding: 12, minHeight: 120 },
subtext: { textAlign: "center", fontSize: 12, color: Colors.light.subtext },
resultRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 4 },
resultLabel: { fontWeight: "700", color: Colors.light.text },
resultValue: { fontWeight: "600", color: Colors.light.subtext },
sep: { height: 1, backgroundColor: "#E5E7EB", marginVertical: 4 },
pill: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 16 },
centerBox: { justifyContent: "center", alignItems: "center", height: 120 },
processingText: { marginTop: 8, fontWeight: "700", color: Colors.light.subtext },
});

