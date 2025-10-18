// 🌐 FreshiFy Global Configuration
// Set the LAN_IP to your current local machine IP address that runs Flask backends.
// Example: 192.168.x.x (for Wi-Fi) or 172.20.x.x (for mobile hotspot)

const IS_DEV = process.env.NODE_ENV === "development";

// ⚙️ Base IP and Ports
export const LAN_IP = IS_DEV ? "192.168.8.102" : "api.freshify.cloud";

export const SENSOR_PORT = 5000;   // Flask Sensor Backend (MQ-137, Gas)
export const IMAGE_PORT  = 5001;   // Flask Image Detection Backend (MobileNetV2)
export const NOTIFY_PORT = 5002;   // Flask Notify/Calendar/Blog/Calculator Backend

// ---- BASE URLS ----
export const SENSOR_BACKEND = `http://${LAN_IP}:${SENSOR_PORT}`;
export const IMAGE_BACKEND  = `http://${LAN_IP}:${IMAGE_PORT}`;
export const NOTIFY_BACKEND = `http://${LAN_IP}:${NOTIFY_PORT}`;

// ---- FEATURE ENDPOINTS ----

// 🧪 Sensor Detection (MQ-137)
export const SENSOR_GAS_API      = `${SENSOR_BACKEND}/gas-detect`;
export const SENSOR_STATUS_API   = `${SENSOR_BACKEND}/status`;
export const SENSOR_HISTORY_API  = `${SENSOR_BACKEND}/history`; // optional if stored

// 🖼️ Image Detection (MobileNetV2)
export const IMAGE_PREDICT_API   = `${IMAGE_BACKEND}/predict`;
export const IMAGE_UPLOAD_API    = `${IMAGE_BACKEND}/upload`;
export const IMAGE_HISTORY_API   = `${IMAGE_BACKEND}/history`;

// 🔔 Notifications
export const NOTIFICATIONS_API   = `${NOTIFY_BACKEND}/notifications`;
export const ADD_NOTIFICATION_API= `${NOTIFY_BACKEND}/notify`;

// 📅 Calendar
export const CALENDAR_ADD_API    = `${NOTIFY_BACKEND}/calendar/add`;
export const CALENDAR_LIST_API   = `${NOTIFY_BACKEND}/calendar/events`;
export const CALENDAR_DELETE_API = `${NOTIFY_BACKEND}/calendar/delete`;

// 📰 Blogs
export const BLOGS_API           = `${NOTIFY_BACKEND}/api/blogs`;
export const BLOGS_DETAIL_API    = (id: string) => `${NOTIFY_BACKEND}/api/blogs/${id}`;
export const BLOGS_DELETE_API    = (id: string) => `${NOTIFY_BACKEND}/api/blogs/${id}`;

// 🧮 Calculator (Cost / Bill Tracker)
export const CALC_RECORDS_API    = `${NOTIFY_BACKEND}/api/records`;
export const CALC_SUMMARY_API    = `${NOTIFY_BACKEND}/api/summary`;

// 💡 Health Check for all backends
export const HEALTH_SENSOR_API   = `${SENSOR_BACKEND}/health`;
export const HEALTH_IMAGE_API    = `${IMAGE_BACKEND}/health`;
export const HEALTH_NOTIFY_API   = `${NOTIFY_BACKEND}/health`;

// ---- GLOBALS ----
export const API_TIMEOUT = 10000; // 10 seconds
export const DEFAULT_HEADERS = {
  "Content-Type": "application/json",
};

// ✅ Calculator screen base URL (used in calculator.tsx)
export const CALC_API_BASE = NOTIFY_BACKEND;



















//_________________________________________________________________________________

//If use This file. use commented /// these line these are work 


// 👉 Set this to the machine that runs your Flask backends.
//E:\Freshify\FreshiFy_Mobile_App_frontend\constants\config.ts

//config.ts
///export const LAN_IP = "192.168.8.102";

///export const SENSOR_PORT = 5000;
///export const IMAGE_PORT  = 5001;
///export const NOTIFY_PORT = 5002;

// ---- Bases ----
///export const SENSOR_BACKEND = `http://${LAN_IP}:${SENSOR_PORT}`;
///export const IMAGE_BACKEND  = `http://${LAN_IP}:${IMAGE_PORT}`;
///export const NOTIFY_BACKEND = `http://${LAN_IP}:${NOTIFY_PORT}`;

// E:\Freshify\FreshiFy_Mobile_App_frontend\constants\config.ts
//export const LAN_IP = "172.20.10.5";  // ⬅️ was 192.168.8.102

//export const SENSOR_PORT = 5000;
//export const IMAGE_PORT  = 5001;
//export const NOTIFY_PORT = 5002;

// Bases
//export const SENSOR_BACKEND = `http://${LAN_IP}:${SENSOR_PORT}`;
//export const IMAGE_BACKEND  = `http://${LAN_IP}:${IMAGE_PORT}`;
//export const NOTIFY_BACKEND = `http://${LAN_IP}:${NOTIFY_PORT}`;




// ---- Feature endpoints ----
///export const BLOGS_API = `${NOTIFY_BACKEND}/api/blogs`;

// ✅ NEW: point calculator screen at the notify server (it will host the endpoints below)
///export const CALC_API_BASE = NOTIFY_BACKEND;

