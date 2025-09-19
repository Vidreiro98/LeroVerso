// app/(tabs)/add.tsx
import { Stack, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Keyboard,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { Category, dbService } from '../../services/database';

export default function AddQuestionPage() {
  const router = useRouter();

  // Campos do formulário
  const [main, setMain] = useState('');
  const [autor, setAutor] = useState('');
  const [op1, setOp1] = useState('');
  const [op2, setOp2] = useState('');
  const [op3, setOp3] = useState('');
  const [correct, setCorrect] = useState<number>(1);
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  // Carregar categorias
  useEffect(() => {
    (async () => {
      try {
        setLoadingCategories(true);
        const cats = await dbService.getCategories();
        setCategories(cats);
        if (cats.length > 0 && !categoryId) setCategoryId(cats[0].id);
      } catch (err) {
        console.warn('Não foi possível carregar categorias:', err);
      } finally {
        setLoadingCategories(false);
      }
    })();
  }, []);

  const isFormValid = () => {
    return (
      main.trim() !== '' &&
      op1.trim() !== '' &&
      op2.trim() !== '' &&
      op3.trim() !== '' &&
      [1, 2, 3].includes(correct) &&
      categoryId.trim() !== ''
    );
  };

  const clearForm = () => {
    setMain('');
    setAutor('');
    setOp1('');
    setOp2('');
    setOp3('');
    setCorrect(1);
    setDescription('');
  };

  const showAlert = (title: string, message?: string) => {
    if (Alert && typeof (Alert as any).alert === 'function') {
      (Alert as any).alert(title, message ?? '');
    } else if (typeof window !== 'undefined' && typeof window.alert === 'function') {
      window.alert(`${title}\n\n${message ?? ''}`);
    }
  };

  const handleSubmit = async () => {
    if (!isFormValid()) {
      showAlert('Formulário incompleto', 'Por favor preenche todos os campos obrigatórios.');
      return;
    }

    try { if (Keyboard && typeof (Keyboard as any).dismiss === 'function') (Keyboard as any).dismiss(); } catch(e){}

    setLoading(true);

    const payload = {
      main: main.trim(),
      autor: autor.trim() || null,
      option1: op1.trim(),
      option2: op2.trim(),
      option3: op3.trim(),
      correct: Number(correct),
      description: description.trim(),
      category_id: categoryId.trim(),
      createdAt: new Date().toISOString()
    };

    try {
      await dbService.addQuestion(payload);
      showAlert('Sucesso', 'Pergunta adicionada com sucesso.');
      clearForm();
    } catch (err) {
      console.error('Erro ao adicionar pergunta:', err);
      showAlert('Erro', 'Não foi possível adicionar a pergunta. Vê o console para detalhes.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Adicionar Pergunta' }} />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Pergunta (texto)</Text>
        <TextInput value={main} onChangeText={setMain} placeholder="Texto da pergunta" multiline numberOfLines={3} style={styles.inputMultiline} />

        <Text style={styles.label}>Autor (opcional)</Text>
        <TextInput value={autor} onChangeText={setAutor} placeholder="Nome do autor" style={styles.input} />

        <Text style={styles.label}>Opção 1</Text>
        <TextInput value={op1} onChangeText={setOp1} placeholder="Opção 1" style={styles.input} />

        <Text style={styles.label}>Opção 2</Text>
        <TextInput value={op2} onChangeText={setOp2} placeholder="Opção 2" style={styles.input} />

        <Text style={styles.label}>Opção 3</Text>
        <TextInput value={op3} onChangeText={setOp3} placeholder="Opção 3" style={styles.input} />

        <Text style={styles.label}>Opção correta</Text>
        <View style={styles.row}>
          {[1, 2, 3].map(n => (
            <TouchableOpacity key={n} style={[styles.choiceBtn, correct === n ? styles.choiceBtnActive : null]} onPress={() => setCorrect(n)}>
              <Text style={styles.choiceText}>{n}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Descrição / Explicação (opcional)</Text>
        <TextInput value={description} onChangeText={setDescription} placeholder="Explicação / observações" multiline numberOfLines={4} style={styles.inputMultiline} />

        <Text style={styles.label}>Categoria</Text>
        <TouchableOpacity style={styles.select} onPress={() => setShowCategoryModal(true)}>
          <Text style={styles.selectText}>{categoryId || 'Selecionar categoria'}</Text>
        </TouchableOpacity>

        {loadingCategories && <ActivityIndicator size="small" style={{ marginTop: 8 }} />}

        <View style={{ height: 20 }} />

        <TouchableOpacity style={[styles.submitBtn, !isFormValid() ? styles.submitDisabled : null]} onPress={handleSubmit} disabled={!isFormValid() || loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Adicionar Pergunta</Text>}
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
          <Text style={styles.cancelText}>Voltar</Text>
        </TouchableOpacity>

        <Modal visible={showCategoryModal} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>
              <Text style={styles.modalTitle}>Selecionar Categoria</Text>
              <ScrollView>
                {categories.length === 0 && (
                  <TouchableOpacity style={styles.modalItem} onPress={() => { setCategoryId(''); setShowCategoryModal(false); }}>
                    <Text style={styles.modalItemText}>Sem categorias disponíveis</Text>
                  </TouchableOpacity>
                )}
                {categories.map(cat => (
                  <TouchableOpacity key={cat.id} style={styles.modalItem} onPress={() => { setCategoryId(cat.id); setShowCategoryModal(false); }}>
                    <Text style={styles.modalItemText}>{cat.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <TouchableOpacity style={styles.modalClose} onPress={() => setShowCategoryModal(false)}>
                <Text style={styles.modalCloseText}>Fechar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40, backgroundColor: '#fff' },
  label: { marginBottom: 6, color: '#333', fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 12, backgroundColor: '#fafafa' },
  inputMultiline: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 12, marginBottom: 12, backgroundColor: '#fafafa', textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  choiceBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, backgroundColor: '#e0e0e0', minWidth: 44, alignItems: 'center' },
  choiceBtnActive: { backgroundColor: '#1565C0' },
  choiceText: { color: '#fff', fontWeight: '700' },
  select: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, backgroundColor: '#fafafa' },
  selectText: { color: '#333' },
  submitBtn: { marginTop: 18, backgroundColor: '#1565C0', padding: 14, borderRadius: 10, alignItems: 'center' },
  submitDisabled: { opacity: 0.6 },
  submitText: { color: '#fff', fontWeight: '700' },
  cancelBtn: { marginTop: 12, alignItems: 'center' },
  cancelText: { color: '#666' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalBox: { backgroundColor: '#fff', borderRadius: 12, maxHeight: '80%', padding: 16 },
  modalTitle: { fontWeight: '700', marginBottom: 12 },
  modalItem: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  modalItemText: { color: '#333' },
  modalClose: { marginTop: 12, alignItems: 'center' },
  modalCloseText: { color: '#1565C0', fontWeight: '700' },
});
