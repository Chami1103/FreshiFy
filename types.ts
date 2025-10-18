// E:\Freshify\FreshiFy_Mobile_App_frontend\types.ts

export type NotificationDoc = {
  id: string;
  message: string;
  createdAt: string;
};

export type HistoryItem = {
  id: string;
  type: "image" | "sensor";
  food: string;
  status: string;
  ethylene?: number | null;
  rgb?: number[] | null; // ✅ Flexible RGB array
  createdAt: string;
};

export type AlertItem = {
  id: string;
  source: "notification" | "sensor-history" | "image-history";
  food?: string;
  status?: string;
  ethylene?: number | null;
  rgb?: number[] | null;
  dateISO: string;
  raw?: string;
};
