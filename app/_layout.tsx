import * as Notifications from "expo-notifications";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "react-native-reanimated";
import Toast from "react-native-toast-message";

import MiniPlayer from "../components/MiniPlayer";
import { AudioPlayerProvider } from "../context/AudioPlayerContext";
import { ReduxProvider } from "../store/provider";

export default function RootLayout() {
  const router = useRouter();

  useEffect(() => {
    // Handle notification tap (e.g., "Now Playing")
    const subscription =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const route: any =
          response.notification.request.content.data?.route;

        if (route) {
          router.push(route);
        }
      });

    return () => subscription.remove();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: "#081B33" }}>
      <ReduxProvider>
        <AudioPlayerProvider>
          {/* Status bar */}
          <StatusBar style="light" />

          {/* App navigation */}
          <Stack
            screenOptions={{
              headerShown: false,
              animation: "slide_from_right",
            }}
          />

          {/* Global mini player */}
          <MiniPlayer />
          <Toast /> 
        </AudioPlayerProvider>
      </ReduxProvider>
    </GestureHandlerRootView>
  );
}