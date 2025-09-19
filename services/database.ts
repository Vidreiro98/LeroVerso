// services/database.ts
import { db } from '@/firebase';
import { collection, getDocs, orderBy, query, where } from 'firebase/firestore';

export interface Category {
  id: string;
  name: string;
  description: string;
  photo_path: string;
}

export interface Content {
  id: string;
  autor: string;
  category_id: string;
  correct: number; // 1, 2, ou 3 indicando qual opção está correta
  main: string; // a pergunta/poema/quiz
  description: string; // descrição da resposta
  option1?: string;
  option2?: string;
  option3?: string;
}

class DatabaseService {
  
  // Buscar todas as categorias
  async getCategories(): Promise<Category[]> {
    try {
      const categoriesRef = collection(db, 'category');
      const q = query(categoriesRef, orderBy('name'));
      const querySnapshot = await getDocs(q);
      
      const categories: Category[] = [];
      querySnapshot.forEach((doc) => {
        categories.push({
          id: doc.id,
          ...doc.data()
        } as Category);
      });
      
      return categories;
    } catch (error) {
      console.error('Erro ao buscar categorias:', error);
      throw error;
    }
  }

  // Buscar uma pergunta aleatória de uma categoria específica
  async getRandomQuestionByCategory(categoryId: string): Promise<Content | null> {
    try {
      const contentRef = collection(db, 'content');
      const q = query(contentRef, where('category_id', '==', categoryId));
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        return null;
      }
      
      // Converter para array e pegar um aleatório
      const questions: Content[] = [];
      querySnapshot.forEach((doc) => {
        questions.push({
          id: doc.id,
          ...doc.data()
        } as Content);
      });
      
      // Selecionar pergunta aleatória
      const randomIndex = Math.floor(Math.random() * questions.length);
      return questions[randomIndex];
      
    } catch (error) {
      console.error('Erro ao buscar pergunta aleatória:', error);
      throw error;
    }
  }

  // Buscar todas as perguntas de uma categoria
  async getQuestionsByCategory(categoryId: string): Promise<Content[]> {
    try {
      const contentRef = collection(db, 'content');
      const q = query(contentRef, where('category_id', '==', categoryId));
      const querySnapshot = await getDocs(q);
      
      const questions: Content[] = [];
      querySnapshot.forEach((doc) => {
        questions.push({
          id: doc.id,
          ...doc.data()
        } as Content);
      });
      
      return questions;
    } catch (error) {
      console.error('Erro ao buscar perguntas da categoria:', error);
      throw error;
    }
  }

  // Buscar uma categoria específica por ID
  async getCategoryById(id: string): Promise<Category | null> {
    try {
      const categoriesRef = collection(db, 'category');
      const querySnapshot = await getDocs(categoriesRef);
      
      let foundCategory: Category | null = null;
      querySnapshot.forEach((doc) => {
        if (doc.id === id) {
          foundCategory = {
            id: doc.id,
            ...doc.data()
          } as Category;
        }
      });
      
      return foundCategory;
    } catch (error) {
      console.error('Erro ao buscar categoria por ID:', error);
      throw error;
    }
  }
}

export const dbService = new DatabaseService();