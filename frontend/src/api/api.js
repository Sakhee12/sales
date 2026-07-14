import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * IMPORTANT:
 * - "localhost" will NOT work from a physical device or emulator.
 * - Replace this with your computer's local network IP, e.g. "http://192.168.1.5:5000/api"
 *   (run `ipconfig` on Windows or `ifconfig`/`ip addr` on Mac/Linux to find it).
 * - Android emulator can use "http://10.0.2.2:5000/api" to reach your host machine.
 * - Once deployed, replace with your production backend URL.
 */
export const BASE_URL = "https://sales-azcd.onrender.com/api";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// Attach the JWT token (if present) to every outgoing request
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Extract a readable error message from any failed request
export const getErrorMessage = (error) => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.message) return error.message;
  return "Something went wrong. Please try again.";
};

export default api;


