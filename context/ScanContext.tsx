//E:\Freshify\FreshiFy_Mobile_App_frontend\context\ScanContext.tsx
import React, { createContext, useContext, useMemo, useState } from "react";

type Scan = {
  id: string;
  type: "image" | "sensor";
  food: string;
  status: string;
  nh3?: number;
  date: string;
};

type NotificationItem = {
  id: string;
  msg: string;
  priority: "high" | "low";
  date: string;
};

type ScanContextType = {
  scans: Scan[];
  notifications: NotificationItem[];
  addScan: (scan: Scan) => void;
  pushNotification: (n: NotificationItem) => void;
  clearNotifications: () => void;
};

const ScanContext = createContext<ScanContextType | null>(null);

export const ScanProvider = ({ children }: { children: React.ReactNode }) => {
  const [scans, setScans] = useState<Scan[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const addScan = (scan: Scan) => setScans((prev) => [scan, ...prev]);
  const pushNotification = (n: NotificationItem) => setNotifications((prev) => [n, ...prev]);
  const clearNotifications = () => setNotifications([]);

  const value = useMemo(
    () => ({ scans, notifications, addScan, pushNotification, clearNotifications }),
    [scans, notifications]
  );

  return <ScanContext.Provider value={value}>{children}</ScanContext.Provider>;
};

export const useScans = (): ScanContextType => {
  const ctx = useContext(ScanContext);
  if (!ctx) throw new Error("useScans must be used inside <ScanProvider>");
  return ctx;
};

