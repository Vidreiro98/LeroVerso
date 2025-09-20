// app/categorias/index.tsx
import { Stack, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { Category, dbService } from '../../services/database';

// 🔹 Mapeamento de imagens locais
const imageMap: Record<string, any> = {
  'pt1.png': require('../../assets/images/pt1.png'),
  'eng1.png': require('../../assets/images/eng1.png'),
  'eng2.png': require('../../assets/images/eng2.png'),
  'eng3.png': require('../../assets/images/eng3.png'),
  // adicione outras imagens que tiver
};

export default function Categorias() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const categoriesData = await dbService.getCategories();
      setCategories(categoriesData);
    } catch (error) {
      console.error('Erro ao carregar categorias:', error);
      Alert.alert('Erro', 'Não foi possível carregar as categorias');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryPress = (category: Category) => {
    router.push({
      pathname: '/categorias/quiz',
      params: { 
        categoryId: category.id,
        categoryName: category.name 
      }
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1565C0" />
        <Text style={styles.loadingText}>Carregando categorias...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Background de azulejos */}
      <View style={styles.backgroundContainer}>
        <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTile, styles.topLeft]} resizeMode="cover"/>
        <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTile, styles.topCenter]} resizeMode="cover"/>
        <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTileSmall, styles.topRightSmall]} resizeMode="cover"/>
        <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTile, styles.bottomLeft]} resizeMode="cover"/>
        <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTile, styles.bottomCenter]} resizeMode="cover"/>
        <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTile, styles.bottomRight]} resizeMode="cover"/>
      </View>

      <Stack.Screen
        options={{
          title: 'Categorias',
          headerStyle: { backgroundColor: '#1565C0' },
          headerTintColor: '#fff',
        }}
      />

      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        style={{ position: 'relative', zIndex: 1 }}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => handleCategoryPress(item)}>
            {/* Imagem à esquerda */}
            {item.photo_path && imageMap[item.photo_path] ? (
              <Image source={imageMap[item.photo_path]} style={styles.image} resizeMode="cover" />
            ) : (
              <View style={[styles.image, { backgroundColor: '#ccc', justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={{ color: '#666' }}>Sem imagem</Text>
              </View>
            )}

            <View style={styles.textContainer}>
              <Text style={styles.title}>{item.name}</Text>
              {item.tag ? (
                <Text style={styles.tag}>{item.tag}</Text>
              ) : null}
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Nenhuma categoria encontrada</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
     backgroundColor: '#ffffff', // branco igual ao index.tsx
  },
  listContainer: {
    padding: 20,
    paddingTop: 30,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#ffff',
    borderRadius: 12,
    marginBottom: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  image: {
    width: 100,
    height: 100,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },
  textContainer: {
    flex: 1,
    padding: 15,
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 6,
    color: '#1565C0',
  },
  tag: {
    fontSize: 14,
    color: '#555',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 50,
  },
  backgroundContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  azulejoTile: {
    position: 'absolute',
    opacity: 0.08,
    borderRadius: 12,
  },
  azulejoTileSmall: {
    position: 'absolute',
    opacity: 0.08,
    borderRadius: 8,
  },
  topLeft: {
    width: 120,
    height: 120,
    top: 80,
    left: -30,
    transform: [{ rotate: '15deg' }],
  },
  topCenter: {
    width: 80,
    height: 80,
    top: 20,
    right: 100,
    transform: [{ rotate: '-10deg' }],
  },
  topRightSmall: {
    width: 50,
    height: 50,
    top: 100,
    right: 20,
    transform: [{ rotate: '25deg' }],
  },
  bottomLeft: {
    width: 100,
    height: 100,
    bottom: 200,
    left: -20,
    transform: [{ rotate: '-15deg' }],
  },
  bottomCenter: {
    width: 90,
    height: 90,
    bottom: 120,
    left: '45%',
    transform: [{ rotate: '20deg' }],
  },
  bottomRight: {
    width: 110,
    height: 80,
    bottom: 180,
    right: -25,
    transform: [{ rotate: '-20deg' }],
  },
});
