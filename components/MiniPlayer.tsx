import { Ionicons } from "@expo/vector-icons";
import React, { useRef } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Modalize } from "react-native-modalize";
import { useAudioPlayer } from "../context/AudioPlayerContext";
import PlayerModal from "./PlayerModal";

export default function MiniPlayer() {
  const { isPlaying, currentTrack, pauseSound, resumeSound, shouldShowMiniPlayer } = useAudioPlayer();
  const modalRef = useRef<Modalize>(null);

  if (!shouldShowMiniPlayer || !currentTrack) return null;

  return (
    <>
      <TouchableOpacity
        style={styles.miniPlayer}
        activeOpacity={0.9}
        onPress={() => modalRef.current?.open()}
      >
        <View style={styles.info}>
          <Ionicons
            name={isPlaying ? "pause" : "play"}
            size={24}
            color="white"
            onPress={(e) => {
              e.stopPropagation();
              isPlaying ? pauseSound() : resumeSound();
            }}
          />
          <Text numberOfLines={1} style={styles.title}>
            {currentTrack.title}
          </Text>
        </View>
        <Ionicons name="chevron-up" size={22} color="white" />
      </TouchableOpacity>

      {/* Pass the ref down */}
      <PlayerModal ref={modalRef} />
    </>
  );
}

const styles = StyleSheet.create({
  miniPlayer: {
    position: "absolute",
    bottom: 60,
    left: 0,
    right: 0,
    backgroundColor: "#0F2C50",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 10,
  },
  info: { flexDirection: "row", alignItems: "center", flex: 1 },
  title: { color: "white", fontSize: 15, marginLeft: 10, flexShrink: 1 },
});