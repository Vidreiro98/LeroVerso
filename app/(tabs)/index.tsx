import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Image,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function HomeScreen() {
  const router = useRouter();

  const [playerName, setPlayerName] = useState("Jogador");
  const [lastScore, setLastScore] = useState<{ correct: number; wrong: number; total: number } | null>(null);
  const [hasProgress, setHasProgress] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      // 🔹 Carrega nome do jogador
      const savedName = await AsyncStorage.getItem("username");
      if (savedName) setPlayerName(savedName);

      // 🔹 Carrega último score
      const savedScore = await AsyncStorage.getItem("lastScore");
      if (savedScore) {
        setLastScore(JSON.parse(savedScore));
        setHasProgress(true);
      }
    };

    loadData();
  }, []);

  const handleStartOrContinue = () => {
    if (hasProgress) {
      // 🔹 Continua de onde parou (podes guardar índice da última pergunta no AsyncStorage no quiz)
      router.push("/categorias/quiz"); 
    } else {
      // 🔹 Começa do início
      router.push("/categorias"); 
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      {/* Background com azulejos */}
      <View style={styles.backgroundContainer}>
        <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTile, styles.topLeft]} resizeMode="cover"/>
        <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTile, styles.topCenter]} resizeMode="cover"/>
        <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTileSmall, styles.topRight]} resizeMode="cover"/>
        <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTile, styles.bottomLeft]} resizeMode="cover"/>
        <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTile, styles.bottomCenter]} resizeMode="cover"/>
        <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTile, styles.bottomRight]} resizeMode="cover"/>
      </View>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft} />
        <TouchableOpacity style={styles.headerRight}>
          <Ionicons name="settings-outline" size={20} color="#64B5F6" />
          <Text style={styles.aboutText}>Sobre</Text>
        </TouchableOpacity>
      </View>

      {/* Conteúdo principal */}
      <View style={styles.mainContent}>
        {/* Logo e Nome App */}
        <View style={styles.logoContainer}>
          <Image source={require("../../assets/images/logo.png")} style={styles.logoIcon} resizeMode="contain" />
          <Text style={styles.appTitle}>LerVerso</Text>
        </View>

        {/* Botão Começar / Continuar */}
        <TouchableOpacity style={styles.continueButton} onPress={handleStartOrContinue}>
          <Text style={styles.continueButtonText}>{hasProgress ? "CONTINUAR" : "COMEÇAR"}</Text>
        </TouchableOpacity>

        {/* Nome do jogador abaixo do botão */}
        <Text style={styles.playerName}>👤 {playerName}</Text>

        {/* Estatísticas apenas se houver progresso */}
        {lastScore && (
          <View style={styles.statsSection}>
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Ionicons name="checkmark-circle" size={18} color="#4CAF50" />
                <Text style={styles.statLabel}>Acertadas: </Text>
                <Text style={styles.statValueCorrect}>{lastScore.correct}</Text>
              </View>
              <View style={styles.statItem}>
                <Ionicons name="close-circle" size={18} color="#F44336" />
                <Text style={styles.statLabel}>Erradas: </Text>
                <Text style={styles.statValueWrong}>{lastScore.wrong}</Text>
              </View>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}



const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    height: 60,
    zIndex: 1,
  },
  playerName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1565C0",
  },
  headerLeft: {
    width: 40,
  },
  headerRight: {
    alignItems: 'center',
    flexDirection: 'column',
  },
  aboutText: {
    fontSize: 12,
    color: '#64B5F6',
    fontWeight: '500',
    marginTop: 2,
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
  continueButton: {
    backgroundColor: '#1565C0',
    paddingVertical: 22,
    paddingHorizontal: 50,
    borderRadius: 10,
    width: '80%',
    alignItems: 'center',
    marginBottom: 50,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  continueButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 1,
  },
  statsSection: {
    width: '100%',
    alignItems: 'center',
  },
  statsContainer: {
    width: '80%',
    marginBottom: 25,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    paddingLeft: 10,
  },
  statLabel: {
    fontSize: 18,
    color: '#666666',
    marginLeft: 10,
  },
  statValueCorrect: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F44336',
  },
  statValueWrong: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F44336',
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 25,
  },
  resetButtonText: {
    color: '#64B5F6',
    fontSize: 16,
    marginLeft: 10,
    fontWeight: '500',
  },
});