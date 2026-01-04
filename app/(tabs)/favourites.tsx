import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function Favourites() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Your saved stories will appear here 💖</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#082032', justifyContent: 'center', alignItems: 'center' },
  text: { color: 'white', fontSize: 16 },
});
