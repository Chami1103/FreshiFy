// Icons.tsx
import React from "react";
import { Bell, Cpu, Camera } from "lucide-react-native";

export const BellAlertIcon = (props: any) => <Bell {...props} />;
export const ChipIcon       = (props: any) => <Cpu {...props} />;
export const CameraIcon     = (props: any) => <Camera {...props} />;

// ✅ quick test component
export const IconTest = () => (
  <Bell color="green" size={32} />
);
