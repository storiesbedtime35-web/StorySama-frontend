import { Ionicons } from '@expo/vector-icons';
import { Asset } from "expo-asset";
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAudioPlayer } from '../../context/AudioPlayerContext';

export default function StoryDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { playSound } = useAudioPlayer();

  const story = {
    id,
    title: 'The Moon Whisperer',
    author: 'Liam Carter',
    publishedDate: 'Oct 10, 2025',
    reads: '3.5M',
    likes: '47.8K',
    episodes: '20',
    about:
      'The Moon Whisperer is a magical story of wonder, mystery, and imagination. Follow Aria as she discovers the secrets hidden within the stars and learns to speak with the moon itself. This story blends adventure, fantasy, and heart in one unforgettable journey.',
    thumbnail: 'https://picsum.photos/600/900',
    audioUrl: '', // sample
  };

  const handleStartListening = async () => {
    let finalUrl = story.audioUrl;

      // ✅ If no remote URL, use local file 1.mp4
      if (!finalUrl) {
        const asset = Asset.fromModule(require("../../assets/images/1.mp4"));
        await asset.downloadAsync(); // ensures it's available locally
        finalUrl = asset.localUri || asset.uri;
      }
    await playSound({
      // url: story.audioUrl,
      url: finalUrl,
      title: story.title,
    });
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={{ uri: story.thumbnail }}
        style={styles.background}
        resizeMode="cover"
      >
        {/* Header */}
        <View style={styles.topButtons}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={28} color="white" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Story Details</Text>

          <TouchableOpacity>
            <Ionicons name="bookmark-outline" size={26} color="white" />
          </TouchableOpacity>
        </View>

        {/* Bottom Card */}
        <View style={styles.bottomCard}>
          <Text style={styles.title}>{story.title}</Text>
          <Text style={styles.subtitle}>
            By {story.author} | Published {story.publishedDate}
          </Text>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View>
              <Text style={styles.statsNumber}>{story.reads}</Text>
              <Text style={styles.statsLabel}>Reads</Text>
            </View>
            <View>
              <Text style={styles.statsNumber}>{story.likes}</Text>
              <Text style={styles.statsLabel}>Likes</Text>
            </View>
            <View>
              <Text style={styles.statsNumber}>{story.episodes}</Text>
              <Text style={styles.statsLabel}>Episodes</Text>
            </View>
          </View>

          {/* About */}
          <ScrollView style={{ maxHeight: 180 }} showsVerticalScrollIndicator={false}>
            <Text style={styles.aboutTitle}>About {story.title}</Text>
            <Text style={styles.aboutText}>{story.about}</Text>
          </ScrollView>

          {/* Action Buttons */}
          <View style={styles.buttonsRow}>
            <TouchableOpacity style={styles.previewBtn}>
              <Text style={styles.previewText}>Preview</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.listenBtn} onPress={handleStartListening}>
              <Text style={styles.listenText}>Start Listening Your Story</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#081B33' },
  background: { flex: 1, justifyContent: 'flex-end' },
  topButtons: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    color: 'white',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 14,
  },
  bottomCard: {
    backgroundColor: '#0D2747',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 24,
    minHeight: 400,
  },
  title: { color: 'white', fontSize: 22, fontWeight: 'bold' },
  subtitle: { color: '#B8C6D1', fontSize: 13, marginTop: 4 },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 20,
  },
  statsNumber: { color: 'white', fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
  statsLabel: { color: '#B8C6D1', fontSize: 12, textAlign: 'center' },
  aboutTitle: { color: '#1ABC9C', fontWeight: 'bold', fontSize: 16, marginBottom: 6 },
  aboutText: { color: '#D4D8DF', fontSize: 14, lineHeight: 20 },
  buttonsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  previewBtn: {
    flex: 1,
    backgroundColor: '#0F2C50',
    borderRadius: 12,
    padding: 12,
    marginRight: 10,
    alignItems: 'center',
  },
  previewText: { color: 'white', fontWeight: '600' },
  listenBtn: {
    flex: 2,
    backgroundColor: '#1ABC9C',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  listenText: { color: 'white', fontWeight: '700', fontSize: 15 },
});