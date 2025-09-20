import React, { useEffect, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { HistoricoItem as DBHistoricoItem, dbService } from '../../services/database';

interface HistoricoItem extends DBHistoricoItem {
  pergunta_texto: string;
  opcoes: string[];
  autor: string;
  descricao: string;
}

export default function HistoryTab() {
  const [historico, setHistorico] = useState<HistoricoItem[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<HistoricoItem | null>(null);

  useEffect(() => {
    const loadHistorico = async () => {
      const historicoData = await dbService.getHistorico();

      const historicoWithQuestions: HistoricoItem[] = await Promise.all(
        historicoData.map(async (item) => {
          const pergunta = await dbService.getQuestionById(item.pergunta_id);

          return {
            ...item,
            pergunta_texto: pergunta?.main || 'Pergunta não encontrada',
            opcoes: [pergunta?.option1, pergunta?.option2, pergunta?.option3].filter(Boolean),
            autor: pergunta?.autor || '',
            descricao: pergunta?.description || '',
          };
        })
      );

      setHistorico(historicoWithQuestions);
    };

    loadHistorico();
  }, []);

  const handleItemPress = (item: HistoricoItem) => {
    setSelectedItem(item);
    setModalVisible(true);
  };

  const renderItem = ({ item }: { item: HistoricoItem }) => {
    const correta = item.status === 'correct';
    return (
      <TouchableOpacity style={styles.item} onPress={() => handleItemPress(item)}>
        <Text style={styles.autor}>{item.leaderboard_name}</Text>
        <Text style={[styles.resposta, { color: correta ? 'green' : 'red' }]}>
          {item.resposta_escolhida} ({correta ? 'Certa' : 'Errada'})
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={historico}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={<Text style={styles.emptyText}>Nenhum histórico disponível</Text>}
      />

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            {selectedItem && (
              <>
                <Text style={styles.modalPergunta}>{selectedItem.pergunta_texto}</Text>
                {selectedItem.opcoes.map((opcao, index) => {
                  const isEscolhida = opcao === selectedItem.resposta_escolhida;
                  const isCorreta = selectedItem.status === 'correct' && isEscolhida;
                  return (
                    <Text
                      key={index}
                      style={[
                        styles.modalOpcao,
                        isEscolhida && { fontWeight: '700', color: isCorreta ? 'green' : 'red' },
                        !isEscolhida && isCorreta && { color: 'green' },
                      ]}
                    >
                      {opcao}
                    </Text>
                  );
                })}
                <Text style={styles.descricao}>Explicação: {selectedItem.descricao}</Text>
                <Text style={styles.autorPergunta}>Autor: {selectedItem.autor}</Text>
                <Pressable style={styles.closeButton} onPress={() => setModalVisible(false)}>
                  <Text style={styles.closeButtonText}>Fechar</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  item: {
    padding: 15,
    marginHorizontal: 20,
    marginVertical: 8,
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  autor: { fontSize: 16, fontWeight: '600', color: '#1565C0' },
  resposta: { fontSize: 14, fontWeight: '600' },
  emptyText: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#666' },
  modalBackground: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContainer: {
    width: '90%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
    elevation: 5,
  },
  modalPergunta: { fontSize: 18, fontWeight: '700', marginBottom: 15, color: '#1565C0' },
  modalOpcao: { fontSize: 16, marginVertical: 4 },
  descricao: { fontSize: 14, marginTop: 10, color: '#555' },
  autorPergunta: { fontSize: 14, marginTop: 5, fontStyle: 'italic', color: '#888' },
  closeButton: { marginTop: 20, backgroundColor: '#1565C0', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  closeButtonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
