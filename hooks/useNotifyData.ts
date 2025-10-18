import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { NOTIFY_BACKEND, SENSOR_BACKEND } from "@/constants/config";

type NotificationDoc = { id: string; message: string; createdAt: string };
type HistoryItem = {
  id: string;
  type: "image" | "sensor";
  food: string;
  status: string;
  ethylene?: number | null;
  rgb?: number[] | null;
  createdAt: string;
};

export const useNotifyData = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<{ notifications: NotificationDoc[]; history: HistoryItem[] }>({
    notifications: [],
    history: [],
  });

  const fetchData = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const [notifRes, histRes] = await Promise.all([
        axios.get<NotificationDoc[]>(`${NOTIFY_BACKEND}/notifications?limit=50`, { timeout: 7000 }),
        axios.get<HistoryItem[]>(`${SENSOR_BACKEND}/history?limit=50`, { timeout: 7000 }),
      ]);
      setData({
        notifications: notifRes.data || [],
        history: histRes.data || [],
      });
    } catch (err: any) {
      setError(err.message || "Failed to fetch alerts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, [fetchData]);

  return { loading, error, getData: () => data, refresh: fetchData };
};
