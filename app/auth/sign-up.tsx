import { useDisableBack } from "@/hooks/useDisableBack";
import { sendPhoneOtp, setGuestSession } from "@/store/features/user/user.functions";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";

import { ENV } from "@/helpers/environment.helpers";
import { FirebaseRecaptchaVerifierModal } from "expo-firebase-recaptcha";

export default function SignUpScreen() {
  const [phone, setPhone] = useState("");
  const router = useRouter();
  const dispatch: any = useDispatch();

  const { isLoading } = useSelector((state: any) => state.user);

  useDisableBack(true);

  // 🔐 reCAPTCHA verifier (MUST be here)
  const recaptchaVerifier = useRef<FirebaseRecaptchaVerifierModal>(null);

  const handleSendOtp = async () => {
    if (!phone || phone.length < 10) return;

    try {
      const fullPhone = "+91" + phone;

      const result = await dispatch(
        sendPhoneOtp({
          phone: fullPhone,
          recaptchaVerifier: recaptchaVerifier.current,
        })
      ).unwrap();

      // ✅ Only navigate after OTP sent
      router.push("/auth/verify-otp");
    } catch (err) {
      console.log("OTP send failed:", err);
    }
  };

  const continueAsGuest = async () => {
    if (isLoading) return;

    try {
      await dispatch(setGuestSession()).unwrap();
      router.replace("/(tabs)");
    } catch (err) {
      console.log("Guest login failed", err);
    }
  };

  return (
    <View style={styles.container}>
      {/* 🔐 REQUIRED reCAPTCHA MODAL */}
      <FirebaseRecaptchaVerifierModal
        ref={recaptchaVerifier}
        firebaseConfig={{
          apiKey: ENV.FIREBASE_API_KEY,
          authDomain: ENV.FIREBASE_AUTH_DOMAIN,
          projectId: ENV.FIREBASE_PROJECT_ID,
          storageBucket: ENV.FIREBASE_STORAGE_BUCKET,
          messagingSenderId: ENV.FIREBASE_MESSAGING_SENDER_ID,
          appId: ENV.FIREBASE_APP_ID,
        }}
      />

      <Image
        source={require("../../assets/images/logo.png")}
        style={styles.logo}
        resizeMode="contain"
      />

      <Text style={styles.heading}>Create an account</Text>
      <Text style={styles.subText}>
        Please enter your details to create an account.
      </Text>

      <TextInput
        placeholder="Phone No."
        placeholderTextColor="#ccc"
        style={styles.input}
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
        maxLength={10}
      />

      <TouchableOpacity
        onPress={handleSendOtp}
        disabled={isLoading}
        style={{ width: "100%", opacity: isLoading ? 0.6 : 1 }}
      >
        <LinearGradient colors={["#2ECC71", "#1ABC9C"]} style={styles.button}>
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Send OTP</Text>
          )}
        </LinearGradient>
      </TouchableOpacity>

      <Text style={styles.orText}>OR</Text>

      <TouchableOpacity style={styles.altButton}>
        <Image
          source={{
            uri: "https://img.icons8.com/color/48/google-logo.png",
          }}
          style={styles.icon}
        />
        <Text style={styles.altText}>Continue with Google</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={continueAsGuest}
        disabled={isLoading}
        style={[
          styles.altButton,
          isLoading && { opacity: 0.6 },
        ]}
      >
        {isLoading ? (
          <ActivityIndicator color="#1ABC9C" />
        ) : (
          <Text style={styles.altText}>Continue as Guest</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

/* ---------------- Styles ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#082032",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  logo: { width: 120, height: 120, marginBottom: 30 },
  heading: { color: "white", fontSize: 22, fontWeight: "bold" },
  subText: {
    color: "#aaa",
    marginTop: 8,
    marginBottom: 24,
    textAlign: "center",
  },
  input: {
    width: "100%",
    backgroundColor: "#0F3460",
    borderRadius: 8,
    padding: 14,
    color: "white",
    marginBottom: 16,
    fontSize: 16,
  },
  button: { padding: 14, borderRadius: 8, alignItems: "center" },
  buttonText: { color: "white", fontWeight: "bold", fontSize: 16 },
  orText: { color: "#999", marginVertical: 16 },
  altButton: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: "#1ABC9C",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    width: "100%",
  },
  icon: { width: 20, height: 20, marginRight: 10 },
  altText: { color: "white", fontSize: 15 },
});