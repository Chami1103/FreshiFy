// 👉 Set this to the machine that runs your Flask backends.
//E:\Freshify\FreshiFy_Mobile_App_frontend\constants\config.ts

//config.ts
export const LAN_IP = "192.168.8.102";

export const SENSOR_PORT = 5000;
export const IMAGE_PORT  = 5001;
export const NOTIFY_PORT = 5002;

// ---- Bases ----
export const SENSOR_BACKEND = `http://${LAN_IP}:${SENSOR_PORT}`;
export const IMAGE_BACKEND  = `http://${LAN_IP}:${IMAGE_PORT}`;
export const NOTIFY_BACKEND = `http://${LAN_IP}:${NOTIFY_PORT}`;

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
export const BLOGS_API = `${NOTIFY_BACKEND}/api/blogs`;

// ✅ NEW: point calculator screen at the notify server (it will host the endpoints below)
export const CALC_API_BASE = NOTIFY_BACKEND;

