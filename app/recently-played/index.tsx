import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    Dimensions,
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const { width } = Dimensions.get('window');

// ✅ Dummy recently played stories (replace with actual user data)
const recentlyPlayedStories = [
  { id: '1', title: 'The Hidden Door', author: 'Liam Carter', thumbnail: 'https://picsum.photos/410/250' },
  { id: '2', title: 'Stars Above', author: 'Maya Bloom', thumbnail: 'https://picsum.photos/411/250' },
  { id: '3', title: 'The Ocean’s Whisper', author: 'Iris Hale', thumbnail: 'https://picsum.photos/412/250' },
  { id: '4', title: 'Into the Mist', author: 'Evan Cole', thumbnail: 'https://picsum.photos/413/250' },
  { id: '5', title: 'Shadow Tales', author: 'Aria Lane', thumbnail: 'https://picsum.photos/414/250' },
  { id: '6', title: 'The Last Horizon', author: 'Nora Vale', thumbnail: 'https://picsum.photos/415/250' },
];

export default function RecentlyPlayedScreen() {
  const router = useRouter();

  const renderItem = ({ item }:any) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/story/${item.id}`)}
      activeOpacity={0.8}
    >
      <Image source={{ uri: item.thumbnail }} style={styles.thumbnail} />
      <View style={styles.textContainer}>
        <Text numberOfLines={1} style={styles.title}>{item.title}</Text>
        <Text numberOfLines={1} style={styles.author}>{item.author}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={26} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Recently Played</Text>
        <View style={{ width: 26 }} />
      </View>

      {/* List */}
      <FlatList
        data={recentlyPlayedStories}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={{ justifyContent: 'space-between', marginBottom: 20 }}
        contentContainerStyle={{ padding: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#081B33' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  headerTitle: { color: 'white', fontSize: 20, fontWeight: 'bold' },

  card: {
    backgroundColor: '#0F2C50',
    borderRadius: 14,
    overflow: 'hidden',
    width: (width - 60) / 2,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  thumbnail: { width: '100%', height: 140 },
  textContainer: { padding: 10 },
  title: { color: 'white', fontSize: 15, fontWeight: '600' },
  author: { color: '#B8C6D1', fontSize: 13, marginTop: 2 },
});
