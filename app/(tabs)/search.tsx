import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';

export default function Search() {
  const [query, setQuery] = useState('');

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Search stories..."
        placeholderTextColor="#ccc"
        value={query}
        onChangeText={setQuery}
        style={styles.input}
      />
      <FlatList
        data={query ? [{ id: 1, title: `Results for "${query}"` }] : []}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <Text style={styles.result}>{item.title}</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#082032', padding: 16 },
  input: { backgroundColor: '#0F3460', padding: 12, borderRadius: 8, color: 'white', marginBottom: 16 },
  result: { color: 'white', padding: 8, fontSize: 16 },
});
