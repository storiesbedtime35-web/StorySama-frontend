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

// ✅ Dummy featured stories (replace with real data from backend later)
const featuredStories = [
  { id: '1', title: 'The Moon Whisperer', author: 'Liam Carter', thumbnail: 'https://picsum.photos/400/250' },
  { id: '2', title: 'Lost in Dreams', author: 'Maya Bloom', thumbnail: 'https://picsum.photos/401/250' },
  { id: '3', title: 'A Sky Full of Stories', author: 'Evan Cole', thumbnail: 'https://picsum.photos/402/250' },
  { id: '4', title: 'Wings of Fire', author: 'Nora Vale', thumbnail: 'https://picsum.photos/403/250' },
  { id: '5', title: 'The Lantern Path', author: 'Aria Lane', thumbnail: 'https://picsum.photos/404/250' },
  { id: '6', title: 'Beyond the Horizon', author: 'Ethan Drake', thumbnail: 'https://picsum.photos/405/250' },
];

export default function FeaturedScreen() {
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
        <Text style={styles.headerTitle}>Featured Stories</Text>
        <View style={{ width: 26 }} /> {/* spacer for symmetry */}
      </View>

      {/* List */}
      <FlatList
        data={featuredStories}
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
    backgroundColor: '#081B33',
  },
  headerTitle: { color: 'white', fontSize: 20, fontWeight: 'bold' },

  card: {
    backgroundColor: '#0F2C50',
    borderRadius: 14,
    overflow: 'hidden',
    width: (width - 60) / 2, // 2 columns with padding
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
