import axios from 'axios';
import {
  Question,
  LeaderboardEntry,
  StartQuizResponse,
  SubmitAnswerResponse,
  QuizResults,
  SaveScoreResponse,
} from '../types';

const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const quizApi = {
  // Get available categories
  getCategories: async (): Promise<string[]> => {
    const response = await api.get('/quiz/categories');
    return response.data.categories;
  },

    // Update startQuiz signature
  startQuiz: async (
    category: string,
    difficulty: string,
    subcategory?: string,
    userName?: string
  ): Promise<StartQuizResponse> => {
    const response = await api.post('/quiz/start', {
      category,
      difficulty,
      subcategory,
      userName,
    });
    return response.data;
  },

  // Add new method
  getSubcategories: async (category: string): Promise<string[]> => {
    const response = await api.get(`/quiz/subcategories/${category}`);
    return response.data.subcategories;
  },

  // Add new method
  getCategoryStructure: async () => {
    const response = await api.get('/quiz/category-structure');
    return response.data.structure;
  },

  // Submit an answer
  submitAnswer: async (
    sessionId: string,
    questionId: string,
    answer: string
  ): Promise<SubmitAnswerResponse> => {
    const response = await api.post('/quiz/answer', {
      sessionId,
      questionId,
      answer,
    });
    return response.data;
  },

  // Get quiz results
  getResults: async (sessionId: string): Promise<QuizResults> => {
    const response = await api.get(`/quiz/results/${sessionId}`);
    return response.data;
  },

  // Save score to leaderboard
  saveScore: async (sessionId: string, name: string): Promise<SaveScoreResponse> => {
    const response = await api.post('/quiz/save-score', {
      sessionId,
      name,
    });
    return response.data;
  },

  // Get leaderboard
  getLeaderboard: async (
    category?: string,
    difficulty?: string,
    limit: number = 10
  ): Promise<LeaderboardEntry[]> => {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (difficulty) params.append('difficulty', difficulty);
    params.append('limit', limit.toString());

    const response = await api.get(`/quiz/leaderboard?${params.toString()}`);
    return response.data.entries;
  },

  // Get leaderboard stats
  getLeaderboardStats: async (category?: string, difficulty?: string) => {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (difficulty) params.append('difficulty', difficulty);

    const response = await api.get(`/quiz/leaderboard/stats?${params.toString()}`);
    return response.data;
  },
};

export default api;
