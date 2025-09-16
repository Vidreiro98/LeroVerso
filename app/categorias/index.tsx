// src/screens/Category.tsx
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Definindo tipos das categorias
type Category = {
  id: string;
  title: string;
  available: boolean;
  targetScreen: string;
};

const categories: Category[] = [
  { id: '1', title: 'Poetas', available: true, targetScreen: 'QMain' },
  { id: '2', title: 'Bíblia', available: true, targetScreen: 'QBibl' },
  { id: '3', title: 'Internacional', available: false, targetScreen: '' },
];

export default function CategoryScreen() {
  const navigation = useNavigation();

  const handlePress = (category: Category) => {
    if (category.available) {
      navigation.navigate(category.targetScreen as never);
    } else {
      alert('Categoria não disponível ainda!');
    }
  };

  const renderItem = ({ item }: { item: Category }) => (
    <TouchableOpacity
      style={[styles.categoryItem, !item.available && styles.categoryItemDisabled]}
      onPress={() => handlePress(item)}
      disabled={!item.available}
    >
      <Text style={styles.categoryText}>{item.title}</Text>
      {!item.available && <Ionicons name="lock-closed-outline" size={20} color="#ccc" />}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Escolha uma categoria</Text>
      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 40,
    backgroundColor: '#ffffff',
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    color: '#1565C0',
    marginBottom: 30,
    textAlign: 'center',
  },
  listContainer: {
    paddingBottom: 20,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 15,
  },
  categoryItemDisabled: {
    backgroundColor: '#f0f0f0',
  },
  categoryText: {
    fontSize: 20,
    fontWeight: '500',
    color: '#1565C0',
  },
});
