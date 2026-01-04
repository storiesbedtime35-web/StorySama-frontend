import { registerTrackPlayer } from "@/services/registerTrackPlayer";
import { Asset } from "expo-asset"; // 👈 add this at the top of your file
import { Audio, AVPlaybackStatus } from "expo-av";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Platform } from "react-native";
import Toast from 'react-native-toast-message';

// ------------------------------------------------
// Context definition
// ------------------------------------------------
type Track = { url: any; title: string };
type AudioContextType = {
  isPlaying: boolean;
  currentTrack: Track | null;
  playSound: (track: Track) => Promise<void>;
  pauseSound: () => Promise<void>;
  resumeSound: () => Promise<void>;
  unloadSound: () => Promise<void>;
  shouldShowMiniPlayer: boolean;
  position: number;
  duration: number;
  videoRef:any  // 👈 add this
  seekTo:any,     // 👈 add this
  seekBy:any, 
};

const AudioPlayerContext = createContext<AudioContextType | null>(null);

// ------------------------------------------------
// Provider
// ------------------------------------------------
export const AudioPlayerProvider = ({ children }: { children: ReactNode }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [playbackObj, setPlaybackObj] = useState<Audio.Sound | null>(null);
  const [shouldShowMiniPlayer, setShouldShowMiniPlayer] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);

  const currentNotificationId = useRef<string | null>(null);
  const videoRef = useRef(null);

  // Seek helpers
const seekTo = async (ms: number) => {
  try {
    if (playbackObj) {
      await playbackObj.setPositionAsync(ms);
      const status = await playbackObj.getStatusAsync();

      // 🧠 Delay ensures playback resumes only after internal position lock
      if (status.isLoaded && isPlaying) {
        setTimeout(async () => {
          try {
            await playbackObj.playAsync();
          } catch (err) {
            console.log("resume audio after seek failed:", err);
          }
        }, 150); // 150ms delay prevents silent pause after seek
      }
    }

    if (videoRef.current) {
      await videoRef.current.setPositionAsync(ms);
      const vStatus = await videoRef.current.getStatusAsync();

      if (vStatus.isLoaded && isPlaying) {
        setTimeout(async () => {
          try {
            await videoRef.current.playAsync();
          } catch (err) {
            console.log("resume video after seek failed:", err);
          }
        }, 150);
      }
    }
  } catch (e) {
    console.log("seekTo error:", e);
  }
};

const seekBy = async (deltaMs: number) => {
  const next = Math.max(0, position + deltaMs);
  await seekTo(next);
};



  // ------------------------------------------------
  // Initial setup
  // ------------------------------------------------
  useEffect(() => {
    (async () => {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: false,
        playThroughEarpieceAndroid: false,
      });

      if (Platform.OS === "android" && Device.isDevice) {
        await Notifications.setNotificationChannelAsync("now-playing", {
          name: "Now Playing",
          importance: Notifications.AndroidImportance.HIGH,
          sound: false,
          vibrationPattern: [0],
          lightColor: "#1abc9c",
        });
      }
    })();

    return () => {
      unloadSound();
    };
  }, []);


  useEffect(() => {
  registerTrackPlayer();
}, []);

  // ------------------------------------------------
  // Notification helper
  // ------------------------------------------------
  const showNotification = async (title: string, playing: boolean) => {
    if (!Device.isDevice) return;

    // Clear old
    if (currentNotificationId.current) {
      await Notifications.dismissNotificationAsync(currentNotificationId.current);
      currentNotificationId.current = null;
    }

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: `${playing ? "🎧 Now Playing" : "⏸️ Paused"}`,
        body: title,
        data: { route: "/player/full" },
      },
      trigger: null,
    });

    currentNotificationId.current = id;
  };

  // ------------------------------------------------
  // Playback logic
  // ------------------------------------------------
  const playSound = async (track: Track) => {
    try {
      if (playbackObj) {
        await playbackObj.unloadAsync();
      }

       // 👇 Determine which source to load
    let source: any;
    if (track?.url) {
      source = { uri: track.url };
    } else {
      // Local fallback: preload asset and use local URI
      const asset = Asset.fromModule(require("../assets/images/1.mp4"));
      await asset.downloadAsync();
      source = { uri: asset.localUri || asset.uri };
      console.log("🎧 Fallback: Playing local file", source.uri);
    }


      const { sound } = await Audio.Sound.createAsync(
        // { uri: track.url },
        source,
        { shouldPlay: true },
        onPlaybackStatusUpdate
      );

      setPlaybackObj(sound);
      setCurrentTrack(track);
      setShouldShowMiniPlayer(true);
      setIsPlaying(true);
      await showNotification(track.title, true);
    } catch (error: any) {
    if (
      error?.message?.includes("AudioFocusNotAcquiredException") ||
      error?.toString()?.includes("AudioFocusNotAcquiredException")
    ) {
      console.log("⚠️ Audio focus not acquired. Another app is using audio output.");
      Toast.show({ type: 'info', text1: 'Audio unavailable', text2: 'Another app is using sound.' });
      // Optionally show a toast or notification to the user
      return;
    }
    console.log("❌ Error playing sound:", error);
  }
  };

  

  const pauseSound = async () => {
    if (playbackObj) {
      await playbackObj.pauseAsync();
      setIsPlaying(false);
      if (currentTrack) await showNotification(currentTrack.title, false);
    }
  };

  const resumeSound = async () => {
    if (playbackObj) {
      await playbackObj.playAsync();
      setIsPlaying(true);
      if (currentTrack) await showNotification(currentTrack.title, true);
    }
  };

  const unloadSound = async () => {
    if (playbackObj) {
      await playbackObj.unloadAsync();
      setPlaybackObj(null);
      setCurrentTrack(null);
      setIsPlaying(false);
      setShouldShowMiniPlayer(false);
      if (currentNotificationId.current) {
        await Notifications.dismissNotificationAsync(currentNotificationId.current);
        currentNotificationId.current = null;
      }
    }
  };

  // ------------------------------------------------
  // Status tracking
  // ------------------------------------------------
  const onPlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (!status.isLoaded) return;
    setPosition(status.positionMillis);
    setDuration(status.durationMillis);
    if (status.didJustFinish) {
      setIsPlaying(false);
    }
  };

  // ------------------------------------------------
  // Context value
  // ------------------------------------------------
  const value: AudioContextType = {
    isPlaying,
    currentTrack,
    playSound,
    pauseSound,
    resumeSound,
    unloadSound,
    shouldShowMiniPlayer,
    position,
    duration,
    videoRef,   // 👈 add this
    seekTo,     // 👈 add this
    seekBy, 
  };

  return (
    <AudioPlayerContext.Provider value={value}>
      {children}
    </AudioPlayerContext.Provider>
  );
};

// ------------------------------------------------
// Hook
// ------------------------------------------------
export const useAudioPlayer = () => {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) throw new Error("useAudioPlayer must be used inside AudioPlayerProvider");
  return ctx;
};