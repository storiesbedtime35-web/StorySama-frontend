import { sendOtp, verifyOtp } from "@/helpers/otp.helpers";
import api from "@/services/api";
import { createAsyncThunk } from "@reduxjs/toolkit";
import * as Application from "expo-application";
import * as SecureStore from "expo-secure-store";


/* ------------------------------------
 SecureStore Keys
------------------------------------ */

const TOKEN_KEY = "auth_token";
const USER_KEY = "auth_user";
const AUTH_TYPE = "auth_type";

/**
 * Restore auth on app launch
 */
const restoreSession = createAsyncThunk(
  "auth/restoreSession",
  async (_, { rejectWithValue }) => {
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      const userStr = await SecureStore.getItemAsync(USER_KEY);

      if (!token || !userStr) {
        return rejectWithValue("No session");
      }

      const user = JSON.parse(userStr);
      return { token, user };
    } catch (err) {
      return rejectWithValue("Failed to restore session");
    }
  }
);

/**
 * Guest login success handler
 * (called after API success)
 */


const setGuestSession = createAsyncThunk(
  "auth/continueAsGuest",
  async (_, { rejectWithValue }) => {
    try {
      console.log('it hit1')
      // 1️⃣ Get or create deviceId
      let deviceId:any = await SecureStore.getItemAsync("device_id");

      if (!deviceId) {
        deviceId = Application.getInstallationIdAsync
          ? await Application.getInstallationIdAsync()
          : `guest-${Date.now()}`;

        await SecureStore.setItemAsync("device_id", deviceId);
      }

      // 2️⃣ API call
      const res = await api.post("/guest", { deviceId });
      console.log(res, 'see ress')
      const { token, user } = res.data;

      // 3️⃣ Persist auth
      await SecureStore.setItemAsync(TOKEN_KEY, token);
      await SecureStore.setItemAsync(AUTH_TYPE, "guest");
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));

      return { token, user };
    } catch (err: any) {
      console.log(err)
      return rejectWithValue(err?.response?.data || "Guest login failed");
    }
  }
);

/**
 * Logout (clear everything)
 */
const logoutUser = createAsyncThunk(
  "auth/logoutUser",
  async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);
    await SecureStore.deleteItemAsync(AUTH_TYPE);
    // return true;
  }
);


const sendPhoneOtp = createAsyncThunk(
  "auth/sendOtp",
  async (phone: string, { rejectWithValue }) => {
    try {
      const verificationId = await sendOtp(phone);
      console.log('this is verr idd : ', verificationId)
      return { verificationId };
    } catch (err) {
      return rejectWithValue("Failed to send OTP");
    }
  }
);


const verifyPhoneOtp = createAsyncThunk(
  "auth/verifyOtp",
  async (
    {
      verificationId,
      code,
      deviceId,
      referralCode,
    }: {
      verificationId: string;
      code: string;
      deviceId: string;
      referralCode?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const firebaseUser = await verifyOtp(
        verificationId,
        code
      );

      const firebaseToken = await firebaseUser.getIdToken();

      // 🔁 Backend verification
      const res = await api.post("/auth/verify-phone", {
        firebaseToken,
        deviceId,
        referralCode,
      });

      const { token, user } = res.data.data;

      await SecureStore.setItemAsync(TOKEN_KEY, token);
      await SecureStore.setItemAsync(AUTH_TYPE, "guest");
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));

      return { token, user };
    } catch (err) {
      return rejectWithValue("OTP verification failed");
    }
  }
);

export {
  logoutUser,
  restoreSession, sendPhoneOtp, setGuestSession, verifyPhoneOtp
};

