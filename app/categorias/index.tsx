// app/categorias/index.tsx
import { Stack, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { Category, dbService } from '../../services/database';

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
    // Navegar para a tela de quiz passando o ID da categoria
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
    <>
      <Stack.Screen
        options={{
          title: 'Voltar',
          headerStyle: { backgroundColor: '#1565C0' },
          headerTintColor: '#fff',
        }}
      />
      
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.backgroundContainer}>
          <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTile, styles.topLeft]} resizeMode="cover"/>
          <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTile, styles.topCenter]} resizeMode="cover"/>
          <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTileSmall, styles.topRight]} resizeMode="cover"/>
          <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTile, styles.bottomLeft]} resizeMode="cover"/>
          <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTile, styles.bottomCenter]} resizeMode="cover"/>
          <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTile, styles.bottomRight]} resizeMode="cover"/>
        </View>

        <View style={styles.mainContent}>
          <View style={styles.logoContainer}>
            <Image source={require('../../assets/images/logo.png')} style={styles.logoIcon} resizeMode="contain"/>
            <Text style={styles.appTitle}></Text>
          </View>
        </View>

        <Text style={styles.title}>Escolha uma categoria</Text>

        {categories.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={styles.button}
            onPress={() => handleCategoryPress(category)}
          >
            <View style={styles.buttonContent}>
              {category.photo_path && (
                <Image 
                  source={{ uri: category.photo_path }} 
                  style={styles.categoryImage}
                  resizeMode="cover"
                />
              )}
              <View style={styles.textContainer}>
                <Text style={styles.buttonText}>{category.name}</Text>
                {category.description && (
                  <Text style={styles.descriptionText}>{category.description}</Text>
                )}
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {categories.length === 0 && (
          <Text style={styles.emptyText}>Nenhuma categoria encontrada</Text>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    fontWeight: '500',
    zIndex: 1,
  },
  button: {
    width: '90%',
    backgroundColor: '#1565C0',
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
  },
  categoryImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
  },
  textContainer: {
    flex: 1,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  descriptionText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    marginTop: 2,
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
  topRight: {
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
  mainContent: {
    paddingHorizontal: 30,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoIcon: {
    width: 100,
    height: 70,
    marginBottom: 10,
  },
  appTitle: {
    fontSize: 42,
    fontWeight: '300',
    color: '#1565C0',
    letterSpacing: 2,
  },
});