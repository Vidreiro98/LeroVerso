import { Stack, useRouter } from 'expo-router';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function Categorias() {
  const router = useRouter();

  return (
    <>
      {/* Configuração do header */}
      <Stack.Screen
        options={{
            title: 'Voltar', // altera o texto
    headerStyle: { backgroundColor: '#1565C0' },
    headerTintColor: '#fff',
        }}
      />
 {/* Conteúdo da tela */}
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
                {/* Logo and App Name */}
                <View style={styles.logoContainer}>
                  <Image source={require('../../assets/images/logo.png')} style={styles.logoIcon} resizeMode="contain"/>
                  <Text style={styles.appTitle}></Text>
                </View>
        </View>

<Text style={styles.title}>Escolha uma categoria</Text>

     

       

        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push('/categorias/poetas')}
        >
          <Text style={styles.buttonText}>Poetas</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push('/categorias/biblia')}
        >
          <Text style={styles.buttonText}>Mitologia</Text>
        </TouchableOpacity>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  
  title: {
    fontSize: 24,
    marginBottom: 20,
    fontWeight: '500',
  },
  button: {
    padding: 15,
    width: '80%',
    backgroundColor: '#1565C0',
    borderRadius: 8,
    marginBottom: 15,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '500',
  },
  container: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#ffffff',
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
    flex: 1,
    paddingHorizontal: 30,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  logoIcon: {
    width: 140,
    height: 95,
    marginBottom: 20,
  },
  appTitle: {
    fontSize: 42,
    fontWeight: '300',
    color: '#1565C0',
    letterSpacing: 2,
  },
});
