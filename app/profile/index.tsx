import { logoutUser } from "@/store/features/user/user.functions";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { useDispatch, useSelector } from "react-redux";

const isGuest = true; // 🔁 toggle true / false to test UI

export default function Profile() {
const { isLoading } = useSelector((state: any) => state.user);

const [logoutHit, setLogoutHit] = useState(false)

  const dispatch = useDispatch()
  const router = useRouter()

  const handleExitGuest = async (type : any) => {
    if(isLoading) return;
  try {
    if(type == 'logout') setLogoutHit(true)
      else setLogoutHit(false)
    await dispatch(logoutUser()).unwrap();
    console.log('its done')
    router.replace("/auth/sign-up");
    // Give SecureStore a tick to flush
    // await new Promise(resolve => setTimeout(resolve, 100));

      // fallback for dev mode
      // router.replace("/auth/sign-up");
  } catch (err) {
    console.log("Logout failed:", err);
  }
};


  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* ================= Header ================= */}
      <View style={styles.header}>
        {/* <Image
          source={require("../assets/images/profile-placeholder.png")}
          style={styles.avatar}
        /> */}

        <View style={styles.avatar}>
          <Ionicons name="person" size={36} color="#1ABC9C" />
        </View>

        <Text style={styles.name}>
          {isGuest ? "Guest User" : "Vaagish Hambiria"}
        </Text>

        <Text style={styles.subText}>
          {isGuest ? "Guest Account" : "+91 XXXXXXXX"}
        </Text>

        {isGuest && (
          <View style={styles.guestBadge}>
            <Text style={styles.guestBadgeText}>GUEST</Text>
          </View>
        )}
      </View>

      {/* ================= Guest Section ================= */}
      {isGuest ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Save your progress</Text>
          <Text style={styles.cardDesc}>
            Sign in to sync your stories, favourites, and listening history
            across devices.
          </Text>

          <TouchableOpacity style={styles.primaryButton}
          onPress={() => handleExitGuest('sign in')}
          disabled={isLoading}
          >
             {isLoading && !logoutHit ? (
                <ActivityIndicator color="#0F3460" />
              ) : (
               <Text style={styles.primaryButtonText}>Sign in / Create Account</Text>
              )}
            
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryButton}
          onPress={() => handleExitGuest('logout')}
          disabled={isLoading}
          >
             {isLoading && logoutHit ? (
                <ActivityIndicator color="#1ABC9C" />
              ) : (
               <Text style={styles.secondaryButtonText}>Exit Guest Mode</Text>
              )}
            
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {/* ================= Account Info ================= */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Account</Text>

            <ProfileRow
              icon="diamond-outline"
              label="Subscription"
              value="Free Plan"
            />

            <ProfileRow
              icon="gift-outline"
              label="Referral Program"
              value="Invite friends"
            />

            <TouchableOpacity style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>Upgrade to Premium</Text>
            </TouchableOpacity>
          </View>

          {/* ================= Actions ================= */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Account Actions</Text>

            <ActionRow label="Edit Profile" />
            <ActionRow label="Manage Subscription" />
          </View>
        </>
      )}

      {/* ================= Logout ================= */}
      {!isGuest && (
        <TouchableOpacity style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={18} color="#FF6B6B" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

/* ================= Reusable Components ================= */

const ProfileRow = ({ icon, label, value }: any) => (
  <View style={styles.row}>
    <Ionicons name={icon} size={20} color="#1ABC9C" />
    <Text style={styles.rowLabel}>{label}</Text>
    <Text style={styles.rowValue}>{value}</Text>
  </View>
);

const ActionRow = ({ label }: any) => (
  <TouchableOpacity style={styles.actionRow}>
    <Text style={styles.actionText}>{label}</Text>
    <Ionicons name="chevron-forward" size={18} color="#aaa" />
  </TouchableOpacity>
);

/* ================= Styles ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#082032",
  },

  header: {
    alignItems: "center",
    paddingVertical: 30,
  },

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#0F3460",
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center'
  },

  name: {
    color: "white",
    fontSize: 20,
    fontWeight: "600",
  },

  subText: {
    color: "#aaa",
    marginTop: 4,
  },

  guestBadge: {
    marginTop: 8,
    backgroundColor: "#1ABC9C",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },

  guestBadgeText: {
    color: "#082032",
    fontSize: 11,
    fontWeight: "bold",
  },

  card: {
    backgroundColor: "#0F3460",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
  },

  cardTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },

  cardDesc: {
    color: "#bbb",
    fontSize: 14,
    marginBottom: 16,
  },

  sectionTitle: {
    color: "#1ABC9C",
    fontSize: 14,
    marginBottom: 12,
    fontWeight: "600",
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },

  rowLabel: {
    color: "white",
    marginLeft: 10,
    flex: 1,
  },

  rowValue: {
    color: "#aaa",
  },

  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: "#1f4068",
  },

  actionText: {
    color: "white",
    fontSize: 15,
  },

  primaryButton: {
    backgroundColor: "#1ABC9C",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },

  primaryButtonText: {
    color: "#082032",
    fontWeight: "bold",
  },

  secondaryButton: {
    borderWidth: 1,
    borderColor: "#1ABC9C",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 12,
  },

  secondaryButtonText: {
    color: "#1ABC9C",
    fontWeight: "600",
  },

  logoutButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },

  logoutText: {
    color: "#FF6B6B",
    marginLeft: 6,
    fontSize: 15,
  },
});