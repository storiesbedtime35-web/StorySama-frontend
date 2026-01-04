import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { logoutUser, restoreSession, sendPhoneOtp, setGuestSession, verifyPhoneOtp } from "./user.functions";

/* ------------------------------------
 Types
------------------------------------ */

export type AuthStatus =
  | "checking"        // app starting
  | "unauthenticated" // not logged in
  | "authenticated";  // logged in (guest or verified)

export interface User {
  _id: string;
  name: string;
  isGuest: boolean;
  authProvider: "guest" | "otp" | "google";
  phone?: string;
  email?: string;
  deviceId?: string;
}

interface UserState {
  status: AuthStatus;
  user: User | null;
  token: string | null;
  
  // OTP
  verificationId: string | null;

  isLoading: boolean;
  error: string | null;
}

/* ------------------------------------
 Initial State
------------------------------------ */

const initialState: UserState = {
  status: "checking",
  user: null,
  token: null,
  
  verificationId: null,

  isLoading: false,
  error: null,
};


const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    /**
     * Used when user upgrades (guest → phone/google)
     */
    updateUser(state, action: PayloadAction<User>) {
      state.user = action.payload;
    },
    updateStatus(state){
      state.status = 'checking'
    },
     finishSplash(state) {
    if (state.status === "checking") {
      state.status = state.token ? "authenticated" : "unauthenticated";
    }
  },
  },
  extraReducers: (builder) => {
    builder

      /* Restore Session */
      .addCase(restoreSession.pending, (state) => {
        state.status = "checking";
        state.isLoading = true;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.status = "authenticated";
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isLoading = false;
      })
      .addCase(restoreSession.rejected, (state) => {
        console.log('check9900')
        // state.status = "unauthenticated";
        state.token = null;
        state.user = null;
        state.isLoading = false;
      })

      /* Guest / Login Success */
      .addCase(setGuestSession.pending, (state, action) => {
        state.isLoading = true;
      })
      .addCase(setGuestSession.fulfilled, (state, action) => {
        state.status = "authenticated";
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isLoading = false;
      })
      .addCase(setGuestSession.rejected, (state, action) => {
        state.isLoading = false;
      })

      /* ---------------- SEND OTP ---------------- */

      .addCase(sendPhoneOtp.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(sendPhoneOtp.fulfilled, (state, action) => {
        state.verificationId = action.payload.verificationId;
        state.isLoading = false;
      })
      .addCase(sendPhoneOtp.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      /* ---------------- VERIFY OTP ---------------- */

      .addCase(verifyPhoneOtp.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifyPhoneOtp.fulfilled, (state, action) => {
        state.status = "authenticated";
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.verificationId = null;
        state.isLoading = false;
      })
      .addCase(verifyPhoneOtp.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      /* Logout */
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.status = "unauthenticated";
        state.user = null;
        state.token = null;
        state.isLoading = false;
      })
      .addCase(logoutUser.rejected, (state) => {
        state.isLoading = false;
      });
  },
});

/* ------------------------------------
 Exports
------------------------------------ */

export const { updateUser, finishSplash, updateStatus } = userSlice.actions;
export default userSlice.reducer;