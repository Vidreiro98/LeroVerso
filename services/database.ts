// services/database.ts
import { db } from '@/firebase';
import { addDoc, collection, getDocs, orderBy, query, where } from 'firebase/firestore';

export interface Category {
  id: string;
  name: string;
  description: string;
  photo_path: string;
  tags: string;
}

export interface Content {
  id: string;
  autor: string;
  category_id: string;
  correct: number;
  main: string;
  description: string;
  option1?: string;
  option2?: string;
  option3?: string;
}
export interface HistoricoItem {
  id: string;
  leaderboard_name: string;
  pergunta_id: string;
  resposta_escolhida: string;
  status: string;
  timestamp: any;
}

class DatabaseService {
  
  // Buscar todas as categorias
  async getCategories(): Promise<Category[]> {
    const categoriesRef = collection(db, 'category');
    const q = query(categoriesRef, orderBy('name'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category));
  }

  // Buscar uma pergunta aleatória de uma categoria
  async getRandomQuestionByCategory(categoryId: string): Promise<Content | null> {
    const contentRef = collection(db, 'content');
    const q = query(contentRef, where('category_id', '==', categoryId));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    const questions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Content));
    const randomIndex = Math.floor(Math.random() * questions.length);
    return questions[randomIndex];
  }

  // Buscar todas as perguntas de uma categoria
  async getQuestionsByCategory(categoryId: string): Promise<Content[]> {
    const contentRef = collection(db, 'content');
    const q = query(contentRef, where('category_id', '==', categoryId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Content));
  }

  // Buscar uma categoria específica por ID
  async getCategoryById(id: string): Promise<Category | null> {
    const categoriesRef = collection(db, 'category');
    const snapshot = await getDocs(categoriesRef);
    const found = snapshot.docs.find(doc => doc.id === id);
    return found ? ({ id: found.id, ...found.data() } as Category) : null;
  }

  // **ADICIONAR PERGUNTA**
  async addQuestion(question: Omit<Content, 'id'>): Promise<string> {
    try {
      const contentRef = collection(db, 'content');
      const docRef = await addDoc(contentRef, question);
      return docRef.id;
    } catch (error) {
      console.error('Erro ao adicionar pergunta:', error);
      throw error;
    }
  }

   async getHistorico(): Promise<HistoricoItem[]> {
    const q = query(collection(db, 'History'), orderBy('timestamp', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HistoricoItem));
  }
}

export const dbService = new DatabaseService();
