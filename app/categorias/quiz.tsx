// app/categorias/quiz.tsx
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { Category, Content, dbService } from '../../services/database';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAuth } from 'firebase/auth';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';

export default function Quiz() {
  const { categoryId, categoryName } = useLocalSearchParams();
  const router = useRouter();

  const [currentQuestion, setCurrentQuestion] = useState<Content | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [showResult, setShowResult] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);

  const [questionQueue, setQuestionQueue] = useState<Content[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    loadInitialData();
  }, []);

  // 🔹 Carrega perguntas e progresso anterior
  const loadInitialData = async () => {
    try {
      setLoading(true);

      const categoryData = await dbService.getCategoryById(categoryId as string);
      setCategory(categoryData);

      // 🔹 Carrega todas perguntas da categoria
      const questions = await dbService.getQuestionsByCategory(categoryId as string);
      setQuestionQueue(questions);

      // 🔹 Verifica se existe progresso salvo
      const savedProgress = await AsyncStorage.getItem('lastProgress');
      if (savedProgress) {
        const { questionId, savedScore } = JSON.parse(savedProgress);
        setScore(savedScore || 0);

        const savedIndex = questions.findIndex(q => q.id === questionId);
        setCurrentIndex(savedIndex >= 0 ? savedIndex : 0);
        setCurrentQuestion(questions[savedIndex >= 0 ? savedIndex : 0]);
      } else {
        setCurrentQuestion(questions[0]);
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Erro', 'Não foi possível carregar o quiz');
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
      const num = Number(correct);
      if (!Number.isNaN(num)) return num;
    }
    return -1;
  };

  const handleOptionPress = async (optionNumber: number) => {
    if (selectedOption !== null) return;

    setSelectedOption(optionNumber);

    const correctIndex = parseCorrectIndex((currentQuestion as any)?.correct);
    const correctNow = correctIndex !== -1 && optionNumber === correctIndex;
    setIsCorrect(correctNow);

    if (correctNow) setScore(prev => prev + 1);

    setShowResult(true);

    // 🔹 Salva progresso após responder
    if (currentQuestion) {
      await AsyncStorage.setItem(
        'lastProgress',
        JSON.stringify({
          questionId: currentQuestion.id,
          savedScore: correctNow ? score + 1 : score
        })
      );
    }
  };

  const loadNextQuestion = async () => {
    const nextIndex = currentIndex + 1;
    if (nextIndex >= questionQueue.length) {
      finishGame();
      return;
    }

    setCurrentIndex(nextIndex);
    setCurrentQuestion(questionQueue[nextIndex]);
    setSelectedOption(null);
    setShowResult(false);
  };

  const finishGame = async () => {
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) return;

      const storedName = await AsyncStorage.getItem('username');
      const playerName = storedName || 'Jogador Anónimo';

      await addDoc(collection(db, 'leaderboard'), {
        userId: user.uid,
        name: playerName,
        score,
        category: categoryName || 'Geral',
        createdAt: serverTimestamp(),
      });

      // 🔹 Limpa progresso
      await AsyncStorage.removeItem('lastProgress');

      Alert.alert('Jogo finalizado!', `A tua pontuação: ${score}`);
      router.push('/(tabs)/leaderboard');
    } catch (err) {
      console.error('Erro ao salvar score:', err);
    }
  };

  const formatTextForRendering = (raw?: string) => {
    if (!raw) return '';
    return String(raw).replace(/\/n\/|\\n/g, '\n');
  };

  if (loading) return <Text>Carregando...</Text>;
  if (!currentQuestion) return <Text>Pergunta não encontrada</Text>;

  return (
    <>
      <Stack.Screen
        options={{
          title: categoryName as string || 'Quiz',
          headerStyle: { backgroundColor: '#1565C0' },
          headerTintColor: '#fff',
        }}
      />

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.balao}>
          <Text style={styles.pergunta}>
            {formatTextForRendering(currentQuestion.main)}
          </Text>
          {currentQuestion.autor && (
            <Text style={styles.autor}>- {formatTextForRendering(currentQuestion.autor)}</Text>
          )}
        </View>

        <View style={styles.opcoesContainer}>
          {[1, 2, 3].map((optionNumber) => (
            <TouchableOpacity
              key={optionNumber}
              style={[
                styles.opcaoButton,
                selectedOption === null
                  ? null
                  : parseCorrectIndex((currentQuestion as any).correct) === optionNumber
                  ? styles.opcaoCorreta
                  : selectedOption === optionNumber
                  ? styles.opcaoIncorreta
                  : styles.opcaoDesabilitada
              ]}
              onPress={() => handleOptionPress(optionNumber)}
              disabled={selectedOption !== null}
            >
              <Text style={styles.opcaoText}>
                {currentQuestion[`op${optionNumber}`]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {selectedOption !== null && (
          <View style={styles.resultContainer}>
            <TouchableOpacity style={styles.nextButton} onPress={loadNextQuestion}>
              <Text style={styles.nextButtonText}>Próxima Pergunta</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.backButton} onPress={finishGame}>
              <Text style={styles.backButtonText}>Terminar Jogo</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, flexGrow: 1, backgroundColor: '#fff' },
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
});
