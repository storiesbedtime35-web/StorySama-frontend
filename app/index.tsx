import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
// import TrackPlayer from "react-native-track-player";
import * as SecureStore from "expo-secure-store";
import { useDispatch } from "react-redux";
// import playerService from "../services/player-service";

// TrackPlayer.registerPlaybackService(() => playerService);

export default function SplashScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  

  useEffect(() => {
    // 🎞️ Fade-in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1200,
      easing: Easing.ease,
      useNativeDriver: true,
    }).start();

   const timer = setTimeout(async () => {
      const token = await SecureStore.getItemAsync("auth_token");

    if (token) {
      router.replace("/(tabs)");
    } else {
      router.replace("/auth/sign-up");
    }
  }, 2200); // allow animation to finish

  return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <Animated.Image
        source={require("../assets/images/logo.png")}
        style={[styles.logo, { opacity: fadeAnim }]}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#082032",
  },
  logo: {
    width: 180,
    height: 180,
  },
});