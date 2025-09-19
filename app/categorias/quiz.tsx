// app/categorias/quiz.tsx
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { Category, Content, dbService } from '../../services/database';

export default function Quiz() {
  const { categoryId, categoryName } = useLocalSearchParams();
  const router = useRouter();
  
  const [currentQuestion, setCurrentQuestion] = useState<Content | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [showResult, setShowResult] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);

  useEffect(() => {
    loadQuestionAndCategory();
  }, []);

  const loadQuestionAndCategory = async () => {
    try {
      setLoading(true);
      
      // Carregar informações da categoria
      const categoryData = await dbService.getCategoryById(categoryId as string);
      setCategory(categoryData);
      
      // Carregar pergunta aleatória
      const question = await dbService.getRandomQuestionByCategory(categoryId as string);
      
      if (question) {
        setCurrentQuestion(question);
      } else {
        Alert.alert('Aviso', 'Não há perguntas disponíveis para esta categoria');
        router.back();
      }
    } catch (error) {
      console.error('Erro ao carregar quiz:', error);
      Alert.alert('Erro', 'Não foi possível carregar o quiz');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  // Como correct é sempre número segundo o que disseste,
  // esta função só garante que, se for passado por engano em outro formato,
  // ainda assim converte corretamente para number.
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

  const handleOptionPress = (optionNumber: number) => {
    if (selectedOption !== null) return; // Já respondeu
    
    setSelectedOption(optionNumber);

    const correctIndex = parseCorrectIndex((currentQuestion as any)?.correct);
    const correctNow = correctIndex !== -1 && optionNumber === correctIndex;
    setIsCorrect(correctNow);
    setShowResult(true);
  };

  const loadNextQuestion = async () => {
    setShowResult(false);
    setSelectedOption(null);
    await loadQuestionAndCategory();
  };

  // Converte /n/ (ou \n) para nova linha e prioriza chaves op1/op2/op3.
  const getOptionText = (optionNumber: number): string => {
    if (!currentQuestion) return '';
    
    const data = currentQuestion as any;
    const candidates = [
      `op${optionNumber}`,
      `option${optionNumber}`,
      `option_${optionNumber}`,
      `op_${optionNumber}`,
    ];

    for (const key of candidates) {
      const val = data[key];
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        // substitui as quebras escritas como "/n/" ou "\n" por newline real
        return String(val).replace(/\/n\/|\\n/g, '\n');
      }
    }

    return `Opção ${optionNumber}`;
  };

  // Aplica estilo baseado na resposta seleccionada / correcta
  const getOptionStyle = (optionNumber: number) => {
    if (selectedOption === null) {
      return styles.opcaoButton;
    }
    
    const correctIndex = parseCorrectIndex((currentQuestion as any)?.correct);

    if (optionNumber === correctIndex) {
      return [styles.opcaoButton, styles.opcaoCorreta];
    } else if (optionNumber === selectedOption && !isCorrect) {
      return [styles.opcaoButton, styles.opcaoIncorreta];
    } else {
      return [styles.opcaoButton, styles.opcaoDesabilitada];
    }
  };

  // util: formata qualquer texto vindo do firestore para aceitar /n/ como quebra
  const formatTextForRendering = (raw?: string) => {
    if (!raw) return '';
    return String(raw).replace(/\/n\/|\\n/g, '\n');
  };

  if (loading) {
    return (
      <>
        <Stack.Screen
          options={{
            title: 'Carregando...',
            headerStyle: { backgroundColor: '#1565C0' },
            headerTintColor: '#fff',
          }}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1565C0" />
          <Text style={styles.loadingText}>Carregando pergunta...</Text>
        </View>
      </>
    );
  }

  if (!currentQuestion) {
    return (
      <>
        <Stack.Screen
          options={{
            title: 'Erro',
            headerStyle: { backgroundColor: '#1565C0' },
            headerTintColor: '#fff',
          }}
        />
        <View style={styles.container}>
          <Text style={styles.errorText}>Pergunta não encontrada</Text>
          <TouchableOpacity style={styles.button} onPress={() => router.back()}>
            <Text style={styles.buttonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </>
    );
  }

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
        <View style={styles.backgroundContainer}>
          <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTile, styles.topLeft]} resizeMode="cover"/>
          <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTile, styles.topCenter]} resizeMode="cover"/>
          <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTileSmall, styles.topRight]} resizeMode="cover"/>
          <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTile, styles.bottomLeft]} resizeMode="cover"/>
          <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTile, styles.bottomCenter]} resizeMode="cover"/>
          <Image source={require('../../assets/images/azuleijo.png')} style={[styles.azulejoTile, styles.bottomRight]} resizeMode="cover"/>
        </View>

        <View style={styles.balao}>
          <Text style={styles.pergunta}>
            {formatTextForRendering((currentQuestion as any).main)}
          </Text>
          {currentQuestion.autor && (
            <Text style={styles.autor}>- {formatTextForRendering((currentQuestion as any).autor)}</Text>
          )}
        </View>

        <View style={styles.opcoesContainer}>
          {[1, 2, 3].map((optionNumber) => (
            <TouchableOpacity
              key={optionNumber}
              style={getOptionStyle(optionNumber)}
              onPress={() => handleOptionPress(optionNumber)}
              disabled={selectedOption !== null}
            >
              <Text style={styles.opcaoText}>
                {getOptionText(optionNumber)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {selectedOption !== null && (
          <View style={styles.resultContainer}>
            <TouchableOpacity style={styles.nextButton} onPress={loadNextQuestion}>
              <Text style={styles.nextButtonText}>Próxima Pergunta</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <Text style={styles.backButtonText}>Voltar às Categorias</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Modal de resultado */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={showResult}
          onRequestClose={() => setShowResult(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={[
                styles.resultTitle, 
                isCorrect ? styles.correctText : styles.incorrectText
              ]}>
                {isCorrect ? '✅ Correto!' : '❌ Incorreto!'}
              </Text>
              
              <Text style={styles.descriptionText}>
                {formatTextForRendering((currentQuestion as any).description)}
              </Text>
              
              <TouchableOpacity 
                style={styles.closeButton} 
                onPress={() => setShowResult(false)}
              >
                <Text style={styles.closeButtonText}>Continuar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </>
  );
}

// ... estilos mantidos exatamente como tinhas
const styles = StyleSheet.create({
  container: {
    padding: 20,
    justifyContent: 'center',
    flexGrow: 1,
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
  errorText: {
    fontSize: 18,
    color: '#F44336',
    textAlign: 'center',
    marginBottom: 20,
  },
  balao: {
    borderWidth: 2,
    borderColor: '#1565C0',
    borderRadius: 15,
    padding: 20,
    marginBottom: 30,
    backgroundColor: '#f9f9f9',
  },
  pergunta: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    color: '#1565C0',
    lineHeight: 24,
  },
  autor: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    textAlign: 'right',
  },
  opcoesContainer: {
    marginBottom: 30,
  },
  opcaoButton: {
    backgroundColor: '#1565C0',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    alignItems: 'center',
  },
  opcaoCorreta: {
    backgroundColor: '#4CAF50',
  },
  opcaoIncorreta: {
    backgroundColor: '#F44336',
  },
  opcaoDesabilitada: {
    backgroundColor: '#BDBDBD',
  },
  opcaoText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  resultContainer: {
    alignItems: 'center',
  },
  nextButton: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    minWidth: 200,
    alignItems: 'center',
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  backButton: {
    backgroundColor: '#666',
    padding: 12,
    borderRadius: 8,
    minWidth: 200,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#fff',
    fontSize: 14,
  },
  button: {
    backgroundColor: '#1565C0',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '500',
  },
  
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    margin: 20,
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  resultTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  correctText: {
    color: '#4CAF50',
  },
  incorrectText: {
    color: '#F44336',
  },
  descriptionText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  closeButton: {
    backgroundColor: '#1565C0',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  // Background styles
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
});
