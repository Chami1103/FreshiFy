import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";

const BASE_URL = "http://192.168.8.102:5000"; // 👈 your backend IP

export default function DetectionScreen() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [imageUri, setImageUri] = useState<string | null>(null);

  // === Upload from Gallery ===
  const handleUploadImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission required", "Please allow gallery access");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
      await sendImageToBackend(result.assets[0].uri);
    }
  };

  // === Capture from Camera ===
  const handleScanImage = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission required", "Please allow camera access");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
      await sendImageToBackend(result.assets[0].uri);
    }
  };

  // === Call Sensor API ===
  const handleSensorScan = async () => {
    try {
      setLoading(true);
      const res = await axios.post(`${BASE_URL}/sensor`, {
        nh3: 35,
        r: 120,
        g: 200,
        b: 150,
      });
      setResult(res.data);
    } catch (err) {
      console.error("❌ Sensor scan failed:", err);
      Alert.alert("Error", "Sensor scan failed");
    } finally {
      setLoading(false);
    }
  };

  // === Send image to backend ===
  const sendImageToBackend = async (uri: string) => {
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("file", {
        uri,
        name: "upload.jpg",
        type: "image/jpeg",
      } as any);

      const res = await axios.post(`${BASE_URL}/predict-image`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setResult(res.data);
    } catch (err) {
      console.error("❌ Image upload failed:", err);
      Alert.alert("Error", "Image processing failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>🔍 Detection</Text>
      <Text style={styles.subheader}>Choose how you want to scan</Text>

      {/* Action Buttons */}
      <View style={styles.buttonsContainer}>
        <TouchableOpacity style={[styles.button, styles.upload]} onPress={handleUploadImage}>
          <Ionicons name="image" size={20} color="white" />
          <Text style={styles.buttonText}>Upload Image</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.scan]} onPress={handleScanImage}>
          <Ionicons name="camera" size={20} color="white" />
          <Text style={styles.buttonText}>Scan Image</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.sensor]} onPress={handleSensorScan}>
          <Ionicons name="wifi" size={20} color="white" />
          <Text style={styles.buttonText}>Sensor Scan</Text>
        </TouchableOpacity>
      </View>

      {/* Loader */}
      {loading && <ActivityIndicator size="large" color="#2563eb" style={{ marginTop: 20 }} />}

      {/* Selected Image Preview */}
      {imageUri && (
        <Image source={{ uri: imageUri }} style={styles.preview} resizeMode="contain" />
      )}

      {/* Result */}
      {result && (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>📊 Scan Result</Text>
          <Text style={styles.resultText}>Food: {result.food || result.FoodType}</Text>
          <Text style={styles.resultText}>Status: {result.status || result.Status}</Text>
          {result.NH3 && <Text style={styles.resultText}>NH₃: {result.NH3} ppm</Text>}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f8fafc" },
  header: { fontSize: 28, fontWeight: "800", color: "#1e293b", marginBottom: 4 },
  subheader: { fontSize: 16, color: "#64748b", marginBottom: 20 },
  buttonsContainer: { flexDirection: "column", gap: 12 },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    borderRadius: 12,
  },
  upload: { backgroundColor: "#10b981" },
  scan: { backgroundColor: "#2563eb" },
  sensor: { backgroundColor: "#f59e0b" },
  buttonText: { color: "white", fontSize: 16, fontWeight: "600", marginLeft: 8 },
  preview: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    marginTop: 20,
    backgroundColor: "#e2e8f0",
  },
  resultCard: {
    marginTop: 20,
    padding: 16,
    backgroundColor: "white",
    borderRadius: 12,
    elevation: 3,
  },
  resultTitle: { fontSize: 18, fontWeight: "700", marginBottom: 8, color: "#1e293b" },
  resultText: { fontSize: 14, color: "#475569", marginBottom: 4 },
});
