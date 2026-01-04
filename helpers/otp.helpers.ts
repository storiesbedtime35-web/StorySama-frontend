import { auth } from "@/services/firebase";
import {
    PhoneAuthProvider,
    signInWithCredential,
} from "firebase/auth";

/**
 * Send OTP
 */
export async function sendOtp(phone: string) {
  const provider = new PhoneAuthProvider(auth);

  // Expo uses silent reCAPTCHA internally
  const verificationId = await provider.verifyPhoneNumber(
    phone,
    undefined as any
  );

  return verificationId;
}

/**
 * Verify OTP
 */
export async function verifyOtp(
  verificationId: string,
  code: string
) {
  const credential = PhoneAuthProvider.credential(
    verificationId,
    code
  );

  const result = await signInWithCredential(auth, credential);
  return result.user;
}