import { Ionicons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import { ResizeMode, Video } from "expo-av";
import * as ScreenOrientation from "expo-screen-orientation";
import React, { forwardRef, useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Animated, Dimensions, Easing, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Modalize } from "react-native-modalize";
import { useAudioPlayer } from "../context/AudioPlayerContext";

const { height } = Dimensions.get("window");

const PlayerModal = forwardRef<Modalize>((props, ref) => {
  const {
    pauseSound,
    resumeSound,
    unloadSound,
    currentTrack,
    videoRef,
    position,
  } = useAudioPlayer();

  const [isVideoReady, setIsVideoReady] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoRatio, setVideoRatio] = useState(16 / 9);

  const [controlsVisible, setControlsVisible] = useState(true);
const fadeAnim = useRef(new Animated.Value(1)).current;
const hideTimer = useRef<NodeJS.Timeout | null>(null);

  const localVideoRef = useRef<Video>(null);
  const activeRef = videoRef || localVideoRef;

  // For scrubber and fade controls
const [videoPosition, setVideoPosition] = useState(0);
const [videoDuration, setVideoDuration] = useState(0);

const [panEnabled, setPanEnabled] = useState(true);

const [isSliding, setIsSliding] = useState(false);
console.log(isSliding, 'see is sliding')
const [previewTime, setPreviewTime] = useState(0);

const [sliderWidth, setSliderWidth] = useState(0);

const animatedX = useRef(new Animated.Value(0)).current;
const animatedOpacity = useRef(new Animated.Value(0)).current; 


const handleSliderLayout = (event) => {
  const { width } = event.nativeEvent.layout;
  setSliderWidth(width);
};

const safeWidth = sliderWidth || 300;
const translateX = animatedX.interpolate({
  inputRange: [0, 1],
  outputRange: [0, safeWidth - 30],
  extrapolate: "clamp",
});


// Format time helper
const formatTime = (ms: number) => {
  const totalSec = Math.floor((ms || 0) / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${sec < 10 ? "0" : ""}${sec}`;
};

const showControls = () => {
  // Always make them visible while sliding
  fadeAnim.stopAnimation();
  setControlsVisible(true);
  Animated.timing(fadeAnim, { toValue: 1, duration: 180, useNativeDriver: false }).start();

  if (hideTimer.current) clearTimeout(hideTimer.current);

  // ⛔ Only auto-hide if not sliding
  if (!isSliding) {
    hideTimer.current = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 260,
        useNativeDriver: false,
      }).start(() => {
        setControlsVisible(false);
      });
    }, 3000);
  }
};

const hideControls = () => {
  if (hideTimer.current) clearTimeout(hideTimer.current);
  Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: false }).start(() => {
    setControlsVisible(false);
  });
};

const toggleControls = () => {
  if (controlsVisible) hideControls(); else showControls();
};

useEffect(() => {
  showControls();
  return () => { if (hideTimer.current) clearTimeout(hideTimer.current); 
    fadeAnim.setValue(1);
  };
}, []);

  // -----------------------------
  // Handle opening (landscape + play)
  // -----------------------------
  const onOpened = useCallback(async () => {
    if (!currentTrack?.url) return;
    try {
      await ScreenOrientation.lockAsync(
        ScreenOrientation.OrientationLock.LANDSCAPE
      );

      await pauseSound();

      const video = activeRef.current;
      if (!video) return;

      const status = await video.getStatusAsync();
      if (!status.isLoaded) {
        await video.loadAsync({ uri: currentTrack.url }, { shouldPlay: false });
      }

      await video.setPositionAsync(position);

      setTimeout(async () => {
        try {
          await video.playAsync();
          setIsVideoPlaying(true);
          showControls();
        } catch (err) {
          console.log("auto-play failed:", err);
        }
      }, 300);

      setIsVideoReady(true);
    } catch (e) {
      console.log("Video sync error:", e);
    }
  }, [currentTrack, pauseSound, position]);

  // -----------------------------
  // Handle modal closed (resume + portrait)
  // -----------------------------
  const onClosed = useCallback(async () => {
    try {
      await activeRef.current?.pauseAsync();
      await resumeSound();
      await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT);
      setIsVideoPlaying(false);
    } catch (e) {
      console.log("Modal close error:", e);
    }
  }, [resumeSound]);

  // -----------------------------
  // Handle manual close (cross button)
  // -----------------------------
  const handleClose = async () => {
    try {
      // Pause video
      await activeRef.current?.pauseAsync();

      // Return to portrait immediately
      await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT);

      // Resume audio
      await resumeSound();

      // Close modal
      (ref as any)?.current?.close();
    } catch (e) {
      console.log("manual close error:", e);
    }
  };

  // -----------------------------
  // Play / Pause toggle
  // -----------------------------
  const handleTogglePlay = async () => {
    const v = activeRef.current;
    if (!v) return;
    try {
      const status = await v.getStatusAsync();
      if (status.isPlaying) {
        await v.pauseAsync();
        setIsVideoPlaying(false);
        showControls();
      } else {
        await v.playAsync();
        setIsVideoPlaying(true);
        showControls();
      }
    } catch (e) {
      console.log("Toggle error:", e);
    }
  };

  // -----------------------------
  // Skip (10s)
  // -----------------------------
  const handleSkip = async (delta: number) => {
    const v = activeRef.current;
    if (!v) return;
    try {
      const st = await v.getStatusAsync();
      if (!st.isLoaded) return;
      const newPos = Math.max(
        0,
        Math.min((st.positionMillis || 0) + delta, st.durationMillis || 0)
      );
      await v.setPositionAsync(newPos);
      showControls();
    if (st.isPlaying) {
      setTimeout(async () => {
        try {
          await v.playAsync();
        } catch (err) {
          console.log("resume after skip error", err);
        }
      }, 150);
    }
    } catch (e) {
      console.log("handleSkip error:", e);
    }
  };

  const handleStatusUpdate = (status: any) => {
    if (!status.isLoaded) return;
    if (status.naturalSize?.width && status.naturalSize?.height) {
      setVideoRatio(status.naturalSize.width / status.naturalSize.height);
    }
    setIsBuffering(status.isBuffering);
    setIsVideoPlaying(status.isPlaying);

  setVideoPosition(status.positionMillis || 0);
  setVideoDuration(status.durationMillis || 0);
  };

  return (
    <Modalize
      ref={ref}
      onOpened={onOpened}
      onClosed={onClosed}
      modalHeight={height}
      snapPoint={height}
      modalStyle={styles.modal}
      handleStyle={styles.handle}
      // panGestureEnabled={true}
      panGestureEnabled={panEnabled}
      scrollViewProps={{
        scrollEnabled: false,
        showsVerticalScrollIndicator: false,
        bounces: false,
      }}
    >
      <Pressable onPress={toggleControls} style={styles.videoContainer}>
  {!isVideoReady && (
    <ActivityIndicator size="large" color="#1ABC9C" style={styles.loader} />
  )}

  <Video
    ref={activeRef}
    style={[styles.video, { aspectRatio: videoRatio }]}
    resizeMode={ResizeMode.CONTAIN}
    shouldPlay={isVideoPlaying}
    // onPlaybackStatusUpdate={(status) => {
    //   // keep your existing status code:
    //   if (!status.isLoaded) return;
    //   if (status.naturalSize?.width && status.naturalSize?.height) {
    //     setVideoRatio(status.naturalSize.width / status.naturalSize.height);
    //   }
    //   setIsBuffering(status.isBuffering);
    //   setIsVideoPlaying(status.isPlaying);
    // }}

  onPlaybackStatusUpdate={handleStatusUpdate} // ✅ must be here
  progressUpdateIntervalMillis={500} 
  />

  {/* Overlay Controls (fades) */}
  <Animated.View
    style={[
      styles.overlayControls,
      { opacity: fadeAnim, pointerEvents: controlsVisible ? "auto" : "none" },
    ]}
  >
    <TouchableOpacity onPress={() => { handleSkip(-10000); showControls(); }}>
      <Ionicons name="play-back" size={32} color="#fff" />
    </TouchableOpacity>

    <TouchableOpacity onPress={() => { handleTogglePlay(); showControls(); }}>
      <Ionicons
        name={isVideoPlaying ? "pause-circle" : "play-circle"}
        size={64}
        color="#fff"
      />
    </TouchableOpacity>

    <TouchableOpacity onPress={() => { handleSkip(10000); showControls(); }}>
      <Ionicons name="play-forward" size={32} color="#fff" />
    </TouchableOpacity>

    <TouchableOpacity onPress={handleClose} style={styles.closeOverlayBtn}>
      <Ionicons name="close" size={30} color="#fff" />
    </TouchableOpacity>

    <View style={styles.bottomBar}>
      <Text style={styles.time}>{formatTime(videoPosition)}</Text>

      <View
      style={{ width: '80%'}}
  onStartShouldSetResponder={() => true}
  onMoveShouldSetResponder={() => true}
  onLayout={handleSliderLayout}
>
  {isSliding && (
  <Animated.View
    style={{
      position: "absolute",
      bottom: 35, // adjust as needed (height above slider)
      // left: animatedX.interpolate({
      //   inputRange: [0, 1],
      //   outputRange: ["5%", "95%"], // moves along slider width
      // }),
      transform: [{ translateX }], // centers label relative to thumb
      opacity: animatedOpacity,
    }}
  >
    <Text
      style={{
        color: "#1ABC9C",
        fontSize: 12,
        fontWeight: "600",
        backgroundColor: "rgba(0,0,0,0.6)",
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
      }}
    >
      {formatTime(previewTime)}
    </Text>
  </Animated.View>
 )} 
  <Slider
    style={{ width: "100%", height: 40 }}
    minimumValue={0}
    maximumValue={1}
    value={videoDuration ? videoPosition / videoDuration : 0}
    minimumTrackTintColor="#1ABC9C"
    maximumTrackTintColor="#23395B"
    thumbTintColor="#1ABC9C"

  onValueChange={(value) => {
  if (videoDuration) {
    if (hideTimer.current) clearTimeout(hideTimer.current); // 🧠 stop fade timer
    setIsSliding(true);
    showControls(); // 🔥 ensures controls stay visible

    setPreviewTime(value * videoDuration);
    Animated.timing(animatedX, {
      toValue: value,
      duration: 50,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();

    Animated.timing(animatedOpacity, {
      toValue: 1,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }
}}
    onSlidingStart={async () => {
  setPanEnabled(false);
  setIsSliding(true);
  showControls();

  // ⏸ Pause video when starting to slide
  const v = activeRef.current;
  if (v) {
    try {
      const st = await v.getStatusAsync();
      if (st.isPlaying) await v.pauseAsync();
    } catch (err) {
      console.log("pause on slide start error:", err);
    }
  }
}}

onSlidingComplete={async (value) => {
  setIsSliding(false);
  setPanEnabled(true);
  showControls();

  const v = activeRef.current;
  if (!v) return;

  try {
    const st = await v.getStatusAsync();
    if (!st.isLoaded) return;

    const dur = st.durationMillis || 0;
    const newPos = Math.max(0, Math.min(value * dur, dur));

    // Seek to new position
    await v.setPositionAsync(newPos);

    // ▶️ Resume automatically after seeking
    setTimeout(async () => {
      try {
        await v.playAsync();
        setIsVideoPlaying(true);
      } catch (err) {
        console.log("resume after seek error:", err);
      }
    }, 120);

    // Fade out preview timer smoothly
    Animated.timing(animatedOpacity, {
      toValue: 0,
      duration: 250,
      useNativeDriver: false,
    }).start(() => setIsSliding(false));
  } catch (e) {
    console.log("seek error:", e);
  }
}}
  />
</View>

      <Text style={styles.time}>{formatTime(videoDuration)}</Text>
    </View>
  </Animated.View>
</Pressable>
    </Modalize>
  );
});

export default PlayerModal;

const styles = StyleSheet.create({
  modal: {
    backgroundColor: "black",
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
  },
  handle: { backgroundColor: "transparent" },
  videoContainer: {
    flex: 1,
    width: "100%",
    backgroundColor: "black",
    justifyContent: "center",
    alignItems: "center",
  },
  video: {
    width: "100%",
    height: undefined,
  },
  loader: {
    position: "absolute",
    top: "50%",
  },
  overlayControls: {
    position: "absolute",
    // top: "40%",
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
    // subtle dim full screen:
  top: 0, left: 0, right: 0, bottom: 0,
  paddingBottom: 60, 
  backgroundColor: "rgba(0,0,0,0.25)",
  // backgroundColor: 'red'
  },
  closeOverlayBtn: {
    position: "absolute",
    top: 40,
    right: 30,
  },

  bottomBar: {
  flexDirection: "row",
  alignItems: "center",
  width: "90%",
  justifyContent: "space-between",
  paddingHorizontal: 10,
  marginBottom: 10,
  // borderWidth: 2,
  position: 'absolute',
  top: '75%',
  // backgroundColor: 'red'
},
slider: { flex: 1, marginHorizontal: 10 },
time: { color: "#fff", fontSize: 12, width: '10%', textAlign: "center" },
});