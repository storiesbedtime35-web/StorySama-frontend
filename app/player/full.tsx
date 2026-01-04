import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAudioPlayer } from '../../context/AudioPlayerContext';

export default function FullPlayer() {
  const { currentTrack, isPlaying, pauseSound, resumeSound, position, duration }: any = useAudioPlayer();
  const router = useRouter();

  if (!currentTrack) return null;

  const formatTime = (ms: number) => {
    const totalSec = Math.floor(ms / 1000);
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Ionicons name="chevron-down" size={28} color="white" />
      </TouchableOpacity>

      <Text style={styles.title}>{currentTrack.title}</Text>

      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { width: `${(position / duration) * 100 || 0}%` }]} />
      </View>
      <Text style={styles.timeText}>
        {formatTime(position)} / {formatTime(duration)}
      </Text>

      <View style={styles.controls}>
        <TouchableOpacity onPress={isPlaying ? pauseSound : resumeSound}>
          <Ionicons name={isPlaying ? 'pause' : 'play'} size={60} color="#1ABC9C" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#081B33', alignItems: 'center', justifyContent: 'center' },
  backBtn: { position: 'absolute', top: 60, left: 20 },
  title: { color: 'white', fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 40 },
  progressContainer: { height: 5, width: '80%', backgroundColor: '#23395B', borderRadius: 3, overflow: 'hidden' },
  progressBar: { height: '100%', backgroundColor: '#1ABC9C' },
  timeText: { color: '#ccc', marginTop: 10 },
  controls: { marginTop: 30 },
});
