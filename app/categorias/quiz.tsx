// app/categorias/quiz.tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { db } from '../../firebase';
import { Category, Content, dbService } from '../../services/database';

type Params = { categoryId?: string; categoryName?: string };

export default function Quiz(): JSX.Element {
  const { categoryId, categoryName } = useLocalSearchParams<Params>();
  const router = useRouter();

  const [currentQuestion, setCurrentQuestion] = useState<Content | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const [questionQueue, setQuestionQueue] = useState<Content[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!categoryId) return;
    loadInitialData();
  }, [categoryId]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      if (!categoryId) throw new Error('categoryId ausente');

      const categoryData = await dbService.getCategoryById(String(categoryId));
      if (!categoryData) throw new Error('Categoria não encontrada');
      setCategory(categoryData);

      const questions = await dbService.getQuestionsByCategory(String(categoryId));
      setQuestionQueue(questions ?? []);

      if (!questions || questions.length === 0) {
        setCurrentQuestion(null);
        return;
      }

      const savedProgress = await AsyncStorage.getItem('lastProgress');
      if (savedProgress) {
        const { questionId, savedScore } = JSON.parse(savedProgress);
        setScore(savedScore || 0);
        const savedIndex = questions.findIndex(q => q.id === questionId);
        const startIndex = savedIndex >= 0 ? savedIndex : 0;
        setCurrentIndex(startIndex);
        setCurrentQuestion(questions[startIndex]);
      } else {
        setCurrentIndex(0);
        setCurrentQuestion(questions[0]);
      }
    } catch (err: any) {
      console.error(err);
      Alert.alert('Erro', 'Não foi possível carregar o quiz.');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const parseCorrectIndex = (correct: any): number => {
    if (correct == null) return -1;
    if (typeof correct === 'number') return correct;
    if (typeof correct === 'string') {
      const digits = correct.match(/\d+/);
      if (digits) return parseInt(digits[0], 10);
    }
    return -1;
  };

  const handleOptionPress = async (optionNumber: number) => {
    if (!currentQuestion || selectedOption !== null) return;

    setSelectedOption(optionNumber);
    const correctIndex = parseCorrectIndex(currentQuestion.correct);
    const correctNow = correctIndex !== -1 && optionNumber === correctIndex;

    if (correctNow) setScore(prev => prev + 1);

    // Salva progresso local
    try {
      await AsyncStorage.setItem(
        'lastProgress',
        JSON.stringify({
          questionId: currentQuestion.id,
          savedScore: correctNow ? score + 1 : score
        })
      );
    } catch (err) {
      console.warn('Erro ao salvar progresso:', err);
    }

    // Salva resposta no History
    try {
      const storedName = await AsyncStorage.getItem('username');
      const playerName = storedName || 'Jogador Anónimo';
      await addDoc(collection(db, 'History'), {
        leaderboard_name: playerName,
        pergunta_id: currentQuestion.id,
        resposta_escolhida: optionNumber,
        status: correctNow ? 'correct' : 'incorrect',
        timestamp: serverTimestamp()
      });
    } catch (err) {
      console.warn('Erro ao salvar no histórico:', err);
    }
  };

  const loadNextQuestion = () => {
    const nextIndex = currentIndex + 1;
    if (nextIndex >= questionQueue.length) {
      finishGame();
      return;
    }
    setCurrentIndex(nextIndex);
    setCurrentQuestion(questionQueue[nextIndex]);
    setSelectedOption(null);
  };

  const finishGame = async () => {
    await AsyncStorage.removeItem('lastProgress');
    Alert.alert('Quiz finalizado!', `Pontuação: ${score}`);
    router.push('/(tabs)/leaderboard');
  };

  const formatText = (text?: string) => text?.replace(/\/n\/|\\n/g, '\n') ?? '';

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 12 }}>Carregando...</Text>
      </View>
    );
  }

  if (!currentQuestion) {
    return (
      <View style={styles.centered}>
        <Text style={{ fontSize: 16, marginBottom: 12 }}>Nenhuma pergunta encontrada.</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={{ color: '#fff' }}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen
        options={{
          title: categoryName || 'Quiz',
          headerStyle: { backgroundColor: '#1565C0' },
          headerTintColor: '#fff',
        }}
      />

      <View style={styles.balao}>
        <Text style={styles.pergunta}>{formatText(currentQuestion.main)}</Text>
        {currentQuestion.autor && <Text style={styles.autor}>- {formatText(currentQuestion.autor)}</Text>}
      </View>

      <View style={styles.opcoesContainer}>
        {[1, 2, 3].map((optionNumber) => {
          const optionText =
            optionNumber === 1 ? currentQuestion.option1 :
            optionNumber === 2 ? currentQuestion.option2 :
            optionNumber === 3 ? currentQuestion.option3 : '';

          const correctIndex = parseCorrectIndex(currentQuestion.correct);

          return (
            <TouchableOpacity
              key={optionNumber}
              style={[
                styles.opcaoButton,
                selectedOption === null
                  ? null
                  : correctIndex === optionNumber
                  ? styles.opcaoCorreta
                  : selectedOption === optionNumber
                  ? styles.opcaoIncorreta
                  : styles.opcaoDesabilitada
              ]}
              onPress={() => handleOptionPress(optionNumber)}
              disabled={selectedOption !== null}
            >
              <Text style={styles.opcaoText}>{optionText}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {selectedOption !== null && (
        <View style={styles.resultContainer}>
          <TouchableOpacity style={styles.nextButton} onPress={loadNextQuestion}>
            <Text style={styles.nextButtonText}>Próxima Pergunta</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.backButton} onPress={finishGame}>
            <Text style={styles.backButtonText}>Terminar Quiz</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, flexGrow: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#fff' },
  balao: { borderWidth: 2, borderColor: '#1565C0', borderRadius: 15, padding: 20, marginBottom: 30, backgroundColor: '#f9f9f9' },
  pergunta: { fontSize: 18, fontWeight: '600', marginBottom: 10, color: '#1565C0', lineHeight: 24 },
  autor: { fontSize: 14, color: '#666', fontStyle: 'italic', textAlign: 'right' },
  opcoesContainer: { marginBottom: 30 },
  opcaoButton: { backgroundColor: '#1565C0', padding: 15, borderRadius: 10, marginBottom: 15, alignItems: 'center' },
  opcaoCorreta: { backgroundColor: '#4CAF50' },
  opcaoIncorreta: { backgroundColor: '#F44336' },
  opcaoDesabilitada: { backgroundColor: '#BDBDBD' },
  opcaoText: { color: '#fff', fontSize: 16, fontWeight: '500', textAlign: 'center' },
  resultContainer: { alignItems: 'center' },
  nextButton: { backgroundColor: '#4CAF50', padding: 15, borderRadius: 10, marginBottom: 10, minWidth: 200, alignItems: 'center' },
  nextButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  backButton: { backgroundColor: '#666', padding: 12, borderRadius: 8, minWidth: 200, alignItems: 'center' },
  backButtonText: { color: '#fff', fontSize: 14 },
  backBtn: { backgroundColor: '#1565C0', padding: 12, borderRadius: 8, minWidth: 140, alignItems: 'center' },
});
