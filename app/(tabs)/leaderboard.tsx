import { collection, getDocs, limit, orderBy, query } from "firebase/firestore";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { db } from "../../firebase";

export default function Leaderboard() {
  const [scores, setScores] = useState<any[]>([]);

  const loadLeaderboard = async () => {
    try {
      const q = query(
        collection(db, "leaderboard"),
        orderBy("correct", "desc"), // 👉 ordena por acertos
        limit(10)
      );
      const snapshot = await getDocs(q);
      setScores(snapshot.docs.map((doc) => doc.data()));
    } catch (err) {
      console.error("Erro ao carregar leaderboard:", err);
    }
  };

  useEffect(() => {
    loadLeaderboard();
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>🏆 Leaderboard</Text>
      {scores.length === 0 ? (
        <Text style={styles.empty}>Ainda não há pontuações</Text>
      ) : (
        scores.map((item, index) => (
          <View key={index} style={styles.card}>
            <Text style={styles.position}>{index + 1}.</Text>
            <View style={styles.info}>
              <Text style={styles.name}>{item.name || "Anónimo"}</Text>
              <Text style={styles.score}>
                ✅ {item.correct} ❌ {item.wrong} | Total: {item.total}
              </Text>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#fff",
    flexGrow: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1565C0",
    marginBottom: 20,
    textAlign: "center",
  },
  empty: {
    textAlign: "center",
    fontSize: 16,
    color: "#666",
    marginTop: 40,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderWidth: 2,
    borderColor: "#1565C0",
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: "#f9f9f9",
  },
  position: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1565C0",
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  score: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
});
