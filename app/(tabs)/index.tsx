import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useRef } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const { width } = Dimensions.get('window');

const featuredStories = [
  { id: '1', title: 'The Moon Whisperer', thumbnail: 'https://picsum.photos/400/250' },
  { id: '2', title: 'Lost in Dreams', thumbnail: 'https://picsum.photos/401/250' },
  { id: '3', title: 'A Sky Full of Stories', thumbnail: 'https://picsum.photos/402/250' },
];

const recentlyPlayed = [
  { id: '4', title: 'The Hidden Door', author: 'Liam Carter' },
  { id: '5', title: 'Stars Above', author: 'Maya Bloom' },
  { id: '6', title: 'The Ocean’s Whisper', author: 'Iris Hale' },
];

const popularStories = [
  { id: '7', title: 'Dreamwalker', author: 'Evan Cole' },
  { id: '8', title: 'The Secret Garden', author: 'Aria Lane' },
  { id: '9', title: 'The Storm Keeper', author: 'Nora Vale' },
];

export default function HomeScreen() {
  const scrollX = useRef(new Animated.Value(0)).current;
  const router = useRouter();

  const renderFeatured = ({ item, index }:any) => {
    const inputRange = [
      (index - 1) * width * 0.8,
      index * width * 0.8,
      (index + 1) * width * 0.8,
    ];

    const scale = scrollX.interpolate({
      inputRange,
      outputRange: [0.9, 1, 0.9],
      extrapolate: 'clamp',
    });

    return (
      <Animated.View style={[styles.featureCard, { transform: [{ scale }] }]}>
        <TouchableOpacity onPress={() => router.push(`/story/${item.id}`)}>
          <Image source={{ uri: item.thumbnail }} style={styles.featureImage} />
          <Text style={styles.featureTitle}>{item.title}</Text>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderVerticalItem = (item:any) => (
    <TouchableOpacity
      key={item.id}
      style={styles.verticalCard}
      onPress={() => router.push(`/story/${item.id}`)}
    >
      <View style={{ flex: 1 }}>
        <Text style={styles.verticalTitle}>{item.title}</Text>
        <Text style={styles.verticalAuthor}>{item.author}</Text>
      </View>
      <Ionicons name="play-circle-outline" color="#1ABC9C" size={30} />
    </TouchableOpacity>
  );

  const SectionHeader = ({ title, onPress }:any) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <TouchableOpacity onPress={onPress}>
        <Text style={styles.seeMore}>See More →</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Featured Stories */}
        <View style={styles.section}>
          <SectionHeader title="Featured Stories" onPress={() => router.push('/featured')} />
          <Animated.FlatList
            data={featuredStories}
            renderItem={renderFeatured}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={width * 0.8}
            decelerationRate="fast"
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { x: scrollX } } }],
              { useNativeDriver: true }
            )}
            contentContainerStyle={{ paddingHorizontal: 10 }}
          />
        </View>

        {/* Recently Played */}
        <View style={styles.section}>
          <SectionHeader title="Recently Played" onPress={() => router.push('/recently-played')} />
          {recentlyPlayed.map(renderVerticalItem)}
        </View>

        {/* Popular Stories */}
        <View style={styles.section}>
          <SectionHeader title="Popular Stories" onPress={() => router.push('/popular')} />
          {popularStories.map(renderVerticalItem)}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#081B33' },

  section: { marginVertical: 16 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 10,
  },
  sectionTitle: { color: 'white', fontSize: 18, fontWeight: '600' },
  seeMore: { color: '#1ABC9C', fontSize: 14 },

  featureCard: {
    width: width * 0.8,
    marginHorizontal: 10,
    borderRadius: 16,
    overflow: 'hidden',
  },
  featureImage: {
    width: '100%',
    height: 200,
    borderRadius: 16,
  },
  featureTitle: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '500',
  },

  verticalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F2C50',
    marginHorizontal: 20,
    marginVertical: 6,
    borderRadius: 12,
    padding: 12,
  },
  verticalTitle: { color: 'white', fontSize: 16, fontWeight: '500' },
  verticalAuthor: { color: '#B8C6D1', fontSize: 13 },
});
