import { Platform } from "react-native";

export async function registerTrackPlayer() {
  // 🚫 Never load TrackPlayer on web or unsupported env
  if (Platform.OS !== "android" && Platform.OS !== "ios") return;

  // 🚫 Expo Go safety check
  if (!global?.__expo?.modules?.ExpoDevClient) {
    console.log("TrackPlayer skipped (not dev client)");
    return;
  }

  try {
    const TrackPlayer = await import("react-native-track-player");
    const service = (await import("./player-service")).default;

    TrackPlayer.registerPlaybackService(() => service);
    console.log("TrackPlayer registered");
  } catch (err) {
    console.log("TrackPlayer not available:", err);
  }
}