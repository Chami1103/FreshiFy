// utils/apiClient.ts
import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from "axios";
import {
  SENSOR_BACKEND,
  IMAGE_BACKEND,
  NOTIFY_BACKEND,
  API_TIMEOUT,
  DEFAULT_HEADERS,
} from "@/constants/config";

import { globalShowToast } from "@/context/ToastContext"; // ✅ fixed import

// 🌐 Create dedicated API clients
const sensorClient = axios.create({
  baseURL: SENSOR_BACKEND,
  timeout: API_TIMEOUT,
  headers: DEFAULT_HEADERS,
});

const imageClient = axios.create({
  baseURL: IMAGE_BACKEND,
  timeout: API_TIMEOUT,
  headers: DEFAULT_HEADERS,
});

const notifyClient = axios.create({
  baseURL: NOTIFY_BACKEND,
  timeout: API_TIMEOUT,
  headers: DEFAULT_HEADERS,
});

// ⚙️ Retry helper (exponential backoff)
async function retryRequest<T>(
  fn: () => Promise<T>,
  retries = 2,
  delay = 800
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (retries > 0) {
      await new Promise((res) => setTimeout(res, delay));
      return retryRequest(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

// 🧩 Centralized error handler
function handleError(error: unknown) {
  const err = error as AxiosError;

  if (err.response) {
    const msg =
      (err.response.data as any)?.error ||
      `Server error (${err.response.status})`;
    console.warn(`[API ERROR] ${err.config?.url} → ${msg}`);
    globalShowToast?.(msg, "error"); // ✅ uses global reference safely
    throw new Error(msg);
  } else if (err.request) {
    const msg = "No response from server. Check your connection.";
    globalShowToast?.(msg, "error");
    throw new Error(msg);
  } else {
    const msg = err.message || "Unexpected error occurred.";
    globalShowToast?.(msg, "error");
    throw new Error(msg);
  }
}

// 🧠 Universal request wrapper with retry + toast + error handling
export async function apiRequest<T = any>(
  client: AxiosInstance,
  url: string,
  config?: AxiosRequestConfig,
  retries = 1
): Promise<T> {
  return retryRequest(async () => {
    try {
      const res = await client.request<T>({ url, ...config });
      return res.data;
    } catch (error) {
      handleError(error);
      throw error;
    }
  }, retries);
}

// 🌈 Export all clients
export const API = {
  sensor: sensorClient,
  image: imageClient,
  notify: notifyClient,
};

export default API;
