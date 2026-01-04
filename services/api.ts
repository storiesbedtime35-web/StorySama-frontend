import { ENV } from "@/helpers/environment.helpers";
import axios from "axios";
import * as SecureStore from "expo-secure-store";

/**
 * Single API instance
 */
const api = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: ENV.REQUEST_TIMEOUT,
  headers: {
    "Content-Type": "application/json",
    "X-APP-KEY": ENV.APP_KEY, 
  },
});

/**
 * Automatically attach token if available
 */
api.interceptors.request.use(
  async (config) => {
    const token = await SecureStore.getItemAsync("auth_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Optional global error handling
 */
api.interceptors.response.use(
  (response) => response?.data,
  (error) => {
    const message =
      error?.response?.error ||
      error?.response?.message ||
      "Something went wrong";

    return Promise.reject({
      success: false,
      message,
      status: error?.status,
    });
  }
);

export default api;