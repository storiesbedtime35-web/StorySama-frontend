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

// ✅ Dummy popular stories
const popularStories = [
  { id: '1', title: 'Dreamwalker', author: 'Evan Cole', thumbnail: 'https://picsum.photos/420/250' },
  { id: '2', title: 'The Secret Garden', author: 'Aria Lane', thumbnail: 'https://picsum.photos/421/250' },
  { id: '3', title: 'The Storm Keeper', author: 'Nora Vale', thumbnail: 'https://picsum.photos/422/250' },
  { id: '4', title: 'Echoes of Time', author: 'Maya Bloom', thumbnail: 'https://picsum.photos/423/250' },
  { id: '5', title: 'Beyond the Stars', author: 'Liam Carter', thumbnail: 'https://picsum.photos/424/250' },
  { id: '6', title: 'Silent Whispers', author: 'Ethan Drake', thumbnail: 'https://picsum.photos/425/250' },
];

export default function PopularStoriesScreen() {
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
        <Text style={styles.headerTitle}>Popular Stories</Text>
        <View style={{ width: 26 }} />
      </View>

      {/* List */}
      <FlatList
        data={popularStories}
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
