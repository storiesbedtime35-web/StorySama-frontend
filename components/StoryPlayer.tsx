import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAudioPlayer } from '../context/AudioPlayerContext';

export default function StoryPlayer() {
  const { isPlaying, trackInfo, play, pause }:any = useAudioPlayer();

  if (!trackInfo) return null;

  return (
    <Animated.View style={styles.miniPlayer}>
      <View style={styles.infoSection}>
        <Ionicons
          name={isPlaying ? 'pause' : 'play'}
          size={26}
          color="white"
          onPress={isPlaying ? pause : play}
        />
        <Text numberOfLines={1} style={styles.title}>
          {trackInfo.title}
        </Text>
      </View>
      <TouchableOpacity>
        <Ionicons name="chevron-up" size={22} color="white" />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  miniPlayer: {
    position: 'absolute',
    bottom: 60, // 👈 keeps it above tab bar
    left: 0,
    right: 0,
    backgroundColor: '#0F2C50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 8,
  },
  infoSection: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  title: { color: 'white', fontSize: 15, marginLeft: 10, flexShrink: 1 },
});
