import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { signInAnonymously } from "firebase/auth";
import { useEffect, useState } from "react";
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { auth } from "../../firebase";

export default function Login() {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const init = async () => {
      try {
        if (!auth.currentUser) {
          await signInAnonymously(auth);
          console.log("Usuário anónimo logado:", auth.currentUser?.uid);
        }

        const saved = await AsyncStorage.getItem("username");
        if (saved) {
          setUsername(saved);
          router.replace("/(tabs)/leaderboard"); // 👉 vai direto se já tem nome
        }
      } catch (error) {
        console.error("Erro login anónimo:", error);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const saveName = async () => {
    if (username.trim().length < 3) {
      Alert.alert("Erro", "O nome deve ter pelo menos 3 caracteres");
      return;
    }
    await AsyncStorage.setItem("username", username.trim());
    router.replace("/(tabs)/leaderboard"); // 👉 depois de salvar nome
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <Text style={{ fontSize: 16, color: "#1565C0" }}>Carregando...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bem-vindo ao Quiz 🎉</Text>
      <Text style={styles.label}>Escolhe um nome:</Text>

      <TextInput
        placeholder="Nome do jogador"
        value={username}
        onChangeText={setUsername}
        style={styles.input}
        placeholderTextColor="#999"
      />

      <TouchableOpacity style={styles.button} onPress={saveName}>
        <Text style={styles.buttonText}>Continuar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1565C0",
    marginBottom: 30,
    textAlign: "center",
  },
  label: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
    marginBottom: 10,
  },
  input: {
    borderWidth: 2,
    borderColor: "#1565C0",
    borderRadius: 10,
    padding: 12,
    marginBottom: 20,
    fontSize: 16,
    color: "#333",
    backgroundColor: "#f9f9f9",
  },
  button: {
    backgroundColor: "#1565C0",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
