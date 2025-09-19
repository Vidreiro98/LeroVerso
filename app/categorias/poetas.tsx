import { Stack, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Exemplo de perguntas para teste
const perguntas = [
  {
    id: 1,
    pergunta: 'Qual famoso navegador português comandou a primeira viagem de circum-navegação?',
    contexto: 'Em busca de especiarias mil, navegou um destemido capitão. Sua frota os oceanos abriu, provando que a Terra é, sim, redonda.',
    opcoes: ['Vasco da Gama', 'Pedro Álvares Cabral', 'Fernão de Magalhães'],
    respostaCorreta: 2, // índice correto no array opcoes
  },
  {
    id: 2,
    pergunta: 'Quem é considerado o pai da poesia portuguesa?',
    contexto: 'O trovador medieval que iniciou a lírica em Portugal.',
    opcoes: ['Camões', 'Francisco Sá de Miranda', 'Paio Soares de Taveirós'],
    respostaCorreta: 2,
  },
];

export default function Poetas() {
  const [index, setIndex] = useState(0);
  const [pontuacao, setPontuacao] = useState(0);
  const [quizFinalizado, setQuizFinalizado] = useState(false);
  const router = useRouter();

  const perguntaAtual = perguntas[index];

  const handleResposta = (opcaoIndex: number) => {
    if (opcaoIndex === perguntaAtual.respostaCorreta) {
      setPontuacao((prev) => prev + 1);
    }

    if (index + 1 < perguntas.length) {
      setIndex(index + 1);
    } else {
      setQuizFinalizado(true);
    }
  };

  if (quizFinalizado) {
    return (
        
      <View style={styles.container}>
        <Text style={styles.title}>Fim do Quiz!</Text>
        <Text style={styles.pontuacao}>Pontuação: {pontuacao} / {perguntas.length}</Text>

        <TouchableOpacity style={styles.button} onPress={() => router.push('/tabs/index')}>
          <Text style={styles.buttonText}>Voltar ao Início</Text>
        </TouchableOpacity>
      </View>
    );
  }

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
        <Text style={styles.pergunta}>{perguntaAtual.pergunta}</Text>
        <Text style={styles.contexto}>{perguntaAtual.contexto}</Text>
      </View>

      <View style={styles.opcoesContainer}>
        {perguntaAtual.opcoes.map((opcao, i) => (
          <TouchableOpacity
            key={i}
            style={styles.opcaoButton}
            onPress={() => handleResposta(i)}
          >
            <Text style={styles.opcaoText}>{opcao}</Text>
          </TouchableOpacity>
        ))}
      </View>

      
    </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    justifyContent: 'center',
    flexGrow: 1,
    backgroundColor: '#ffffff',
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
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 10,
    color: '#1565C0',
  },
  contexto: {
    fontSize: 16,
    color: '#444',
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
  opcaoText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderColor: '#ddd',
    paddingTop: 15,
  },
  footerText: {
    fontSize: 16,
    color: '#1565C0',
    fontWeight: '500',
  },
  title: {
    fontSize: 26,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
  },
  pontuacao: {
    fontSize: 22,
    textAlign: 'center',
    marginBottom: 20,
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
