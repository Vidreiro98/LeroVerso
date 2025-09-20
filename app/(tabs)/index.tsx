// app/index.tsx (HomeScreen integrado com "login" - escolher nome)
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { getAuth, signInAnonymously } from "firebase/auth";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Keyboard,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { auth } from "../../firebase";

export default function HomeScreen() {
  const router = useRouter();

  const [playerName, setPlayerName] = useState<string | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [lastScore, setLastScore] = useState<{ correct: number; wrong: number; total: number } | null>(null);
  const [hasProgress, setHasProgress] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(true);

  // Inicial: garante login anónimo e carrega AsyncStorage
  useEffect(() => {
    const init = async () => {
      try {
        // tenta garantir que há um user anónimo (se necessário)
        try {
          const current = getAuth().currentUser;
          if (!current) {
            await signInAnonymously(auth);
            console.log("Sign-in anónimo efetuado:", getAuth().currentUser?.uid);
          } else {
            console.log("User já autenticado:", current.uid);
          }
        } catch (err) {
          console.warn("Sign-in anónimo falhou (pode não ser crítico se não usas autenticação):", err);
        }

        // carrega nome guardado
        const savedName = await AsyncStorage.getItem("username");
        if (savedName) {
          setPlayerName(savedName);
        }

        // carrega último score / progresso
        const savedScore = await AsyncStorage.getItem("lastScore");
        if (savedScore) {
          try {
            const parsed = JSON.parse(savedScore);
            setLastScore(parsed);
            setHasProgress(true);
          } catch (err) {
            console.warn("lastScore inválido no AsyncStorage:", err);
          }
        } else {
          setHasProgress(false);
        }
      } catch (err) {
        console.error("Erro init HomeScreen:", err);
      } finally {
        setLoadingInitial(false);
      }
    };
    init();
  }, []);

  // Ao clicar Começar/Continuar
  const handleStartOrContinue = () => {
    // Se não têm nome, pede para escrever
    if (!playerName) {
      setEditingName(true);
      setNameDraft("");
      return;
    }

    // se existe progresso, tentar continuar; senão navegar para categorias
    if (hasProgress) {
      router.push("/categorias/quiz");
    } else {
      router.push("/categorias");
    }
  };

  // Salvar nome: guarda no AsyncStorage e fecha edição
  const saveName = async () => {
    const trimmed = nameDraft.trim();
    if (trimmed.length < 3) {
      Alert.alert("Erro", "O nome deve ter pelo menos 3 caracteres");
      return;
    }

    try {
      // garante signIn anónimo antes de gravar (se não houver)
      try {
        if (!getAuth().currentUser) {
          await signInAnonymously(auth);
          console.log("Sign-in anónimo efetuado (saveName):", getAuth().currentUser?.uid);
        }
      } catch (err) {
        console.warn("Não foi possível fazer sign-in anónimo ao salvar nome:", err);
      }

      await AsyncStorage.setItem("username", trimmed);
      setPlayerName(trimmed);
      setEditingName(false);
      Keyboard.dismiss();
      Alert.alert("Tudo pronto!", `Bem-vindo(a), ${trimmed}`);
    } catch (err) {
      console.error("Erro ao salvar nome:", err);
      Alert.alert("Erro", "Não foi possível salvar o nome. Tenta novamente.");
    }
  };

  const startEditing = () => {
    setNameDraft(playerName ?? "");
    setEditingName(true);
  };

  const cancelEditing = () => {
    setEditingName(false);
    setNameDraft("");
  };

  const clearProgress = async () => {
    try {
      await AsyncStorage.removeItem("lastScore");
      await AsyncStorage.removeItem("lastProgress");
      setLastScore(null);
      setHasProgress(false);
      Alert.alert("Progresso apagado", "O teu progresso foi removido.");
    } catch (err) {
      console.warn("Erro ao limpar progresso:", err);
      Alert.alert("Erro", "Não foi possível limpar o progresso.");
    }
  };

  const formatStat = (val?: number) => (typeof val === "number" ? String(val) : "-");

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      {/* Background com azulejos */}
      <View style={styles.backgroundContainer}>
        <Image source={require("../../assets/images/azuleijo.png")} style={[styles.azulejoTile, styles.topLeft]} resizeMode="cover"/>
        <Image source={require("../../assets/images/azuleijo.png")} style={[styles.azulejoTile, styles.topCenter]} resizeMode="cover"/>
        <Image source={require("../../assets/images/azuleijo.png")} style={[styles.azulejoTileSmall, styles.topRight]} resizeMode="cover"/>
        <Image source={require("../../assets/images/azuleijo.png")} style={[styles.azulejoTile, styles.bottomLeft]} resizeMode="cover"/>
        <Image source={require("../../assets/images/azuleijo.png")} style={[styles.azulejoTile, styles.bottomCenter]} resizeMode="cover"/>
        <Image source={require("../../assets/images/azuleijo.png")} style={[styles.azulejoTile, styles.bottomRight]} resizeMode="cover"/>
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

        {/* Nome do jogador / edição */}
        <View style={styles.nameSection}>
          {!loadingInitial && editingName ? (
            <>
              <TextInput
                placeholder="Escolhe um nome (mín. 3 caracteres)"
                value={nameDraft}
                onChangeText={setNameDraft}
                style={styles.input}
                placeholderTextColor="#999"
                maxLength={30}
                autoFocus
              />
              <View style={styles.nameButtonsRow}>
                <TouchableOpacity style={[styles.smallButton, { backgroundColor: "#1565C0" }]} onPress={saveName}>
                  <Text style={styles.smallButtonText}>Guardar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.smallButton, { backgroundColor: "#999" }]} onPress={cancelEditing}>
                  <Text style={styles.smallButtonText}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.playerName}>👤 {playerName ?? "Jogador (escolhe um nome)"}</Text>
              <View style={styles.nameActions}>
                {playerName ? (
                  <TouchableOpacity onPress={startEditing} style={styles.editNameBtn}>
                    <Text style={styles.editNameText}>Editar nome</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity onPress={() => setEditingName(true)} style={styles.editNameBtn}>
                    <Text style={styles.editNameText}>Escolher nome</Text>
                  </TouchableOpacity>
                )}
              </View>
            </>
          )}
        </View>

        {/* Estatísticas */}
        <View style={styles.statsSection}>
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Ionicons name="checkmark-circle" size={18} color="#4CAF50" />
              <Text style={styles.statLabel}>Acertadas: </Text>
              <Text style={styles.statValueCorrect}>{formatStat(lastScore?.correct)}</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="close-circle" size={18} color="#F44336" />
              <Text style={styles.statLabel}>Erradas: </Text>
              <Text style={styles.statValueWrong}>{formatStat(lastScore?.wrong)}</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="albums-outline" size={18} color="#1565C0" />
              <Text style={styles.statLabel}>Total perguntas: </Text>
              <Text style={styles.statValueTotal}>{formatStat(lastScore?.total)}</Text>
            </View>
          </View>

          {/* botão para apagar progresso (opcional) */}
          {hasProgress && (
            <TouchableOpacity style={styles.resetButton} onPress={() => {
              Alert.alert(
                "Apagar progresso",
                "Tens a certeza que queres apagar o último progresso salvo?",
                [
                  { text: "Cancelar", style: "cancel" },
                  { text: "Apagar", style: "destructive", onPress: clearProgress }
                ]
              );
            }}>
              <Text style={styles.resetButtonText}>Apagar progresso</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  backgroundContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  azulejoTile: {
    position: "absolute",
    opacity: 0.08,
    borderRadius: 12,
  },
  azulejoTileSmall: {
    position: "absolute",
    opacity: 0.08,
    borderRadius: 8,
  },
  topLeft: {
    width: 120,
    height: 120,
    top: 80,
    left: -30,
    transform: [{ rotate: "15deg" }],
  },
  topCenter: {
    width: 80,
    height: 80,
    top: 20,
    right: 100,
    transform: [{ rotate: "-10deg" }],
  },
  topRight: {
    width: 50,
    height: 50,
    top: 100,
    right: 20,
    transform: [{ rotate: "25deg" }],
  },
  bottomLeft: {
    width: 100,
    height: 100,
    bottom: 200,
    left: -20,
    transform: [{ rotate: "-15deg" }],
  },
  bottomCenter: {
    width: 90,
    height: 90,
    bottom: 120,
    left: "45%",
    transform: [{ rotate: "20deg" }],
  },
  bottomRight: {
    width: 110,
    height: 80,
    bottom: 180,
    right: -25,
    transform: [{ rotate: "-20deg" }],
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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
    alignItems: "center",
    flexDirection: "column",
  },
  aboutText: {
    fontSize: 12,
    color: "#64B5F6",
    fontWeight: "500",
    marginTop: 2,
  },
  mainContent: {
    flex: 1,
    paddingHorizontal: 30,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 60,
  },
  logoIcon: {
    width: 140,
    height: 95,
    marginBottom: 20,
  },
  appTitle: {
    fontSize: 42,
    fontWeight: "300",
    color: "#1565C0",
    letterSpacing: 2,
  },
  continueButton: {
    backgroundColor: "#1565C0",
    paddingVertical: 22,
    paddingHorizontal: 50,
    borderRadius: 10,
    width: "80%",
    alignItems: "center",
    marginBottom: 18,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  continueButtonText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: 1,
  },
  nameSection: {
    alignItems: "center",
    marginBottom: 18,
  },
  input: {
    borderWidth: 2,
    borderColor: "#1565C0",
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    fontSize: 16,
    color: "#333",
    backgroundColor: "#f9f9f9",
    width: "80%",
  },
  nameButtonsRow: {
    flexDirection: "row",
    gap: 12,
  },
  smallButton: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    marginHorizontal: 8,
  },
  smallButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  nameActions: {
    marginTop: 8,
  },
  editNameBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: "transparent",
  },
  editNameText: {
    color: "#64B5F6",
    fontSize: 13,
    fontWeight: "600",
  },
  statsSection: {
    width: "100%",
    alignItems: "center",
  },
  statsContainer: {
    width: "80%",
    marginBottom: 12,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    paddingLeft: 10,
  },
  statLabel: {
    fontSize: 16,
    color: "#666666",
    marginLeft: 10,
  },
  statValueCorrect: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#4CAF50",
    marginLeft: 6,
  },
  statValueWrong: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#F44336",
    marginLeft: 6,
  },
  statValueTotal: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1565C0",
    marginLeft: 6,
  },
  resetButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  resetButtonText: {
    color: "#64B5F6",
    fontSize: 14,
    marginLeft: 10,
    fontWeight: "500",
  },
});
