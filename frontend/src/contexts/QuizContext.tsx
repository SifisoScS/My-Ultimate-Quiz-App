import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Question, QuizAnswer, QuizResults } from '../types';

interface QuizState {
  sessionId: string | null;
  category: string;
  difficulty: string;
  totalQuestions: number;
  currentQuestionIndex: number;
  currentQuestion: Question | null;
  score: number;
  answers: QuizAnswer[];
  isLoading: boolean;
  error: string | null;
  quizCompleted: boolean;
  results: QuizResults | null;
}

interface QuizContextType extends QuizState {
  setSessionId: (id: string) => void;
  setCategory: (category: string) => void;
  setDifficulty: (difficulty: string) => void;
  setTotalQuestions: (total: number) => void;
  setCurrentQuestion: (question: Question | null) => void;
  incrementScore: () => void;
  addAnswer: (answer: QuizAnswer) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  completeQuiz: (results: QuizResults) => void;
  resetQuiz: () => void;
  nextQuestion: () => void;
}

const initialState: QuizState = {
  sessionId: null,
  category: 'All',
  difficulty: 'All',
  totalQuestions: 0,
  currentQuestionIndex: 0,
  currentQuestion: null,
  score: 0,
  answers: [],
  isLoading: false,
  error: null,
  quizCompleted: false,
  results: null,
};

const QuizContext = createContext<QuizContextType | undefined>(undefined);

export const QuizProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<QuizState>(initialState);

  const setSessionId = (id: string) => {
    setState((prev) => ({ ...prev, sessionId: id }));
  };

  const setCategory = (category: string) => {
    setState((prev) => ({ ...prev, category }));
  };

  const setDifficulty = (difficulty: string) => {
    setState((prev) => ({ ...prev, difficulty }));
  };

  const setTotalQuestions = (total: number) => {
    setState((prev) => ({ ...prev, totalQuestions: total }));
  };

  const setCurrentQuestion = (question: Question | null) => {
    setState((prev) => ({ ...prev, currentQuestion: question }));
  };

  const incrementScore = () => {
    setState((prev) => ({ ...prev, score: prev.score + 1 }));
  };

  const addAnswer = (answer: QuizAnswer) => {
    setState((prev) => ({ ...prev, answers: [...prev.answers, answer] }));
  };

  const setLoading = (loading: boolean) => {
    setState((prev) => ({ ...prev, isLoading: loading }));
  };

  const setError = (error: string | null) => {
    setState((prev) => ({ ...prev, error }));
  };

  const completeQuiz = (results: QuizResults) => {
    setState((prev) => ({ ...prev, quizCompleted: true, results }));
  };

  const nextQuestion = () => {
    setState((prev) => ({ 
      ...prev, 
      currentQuestionIndex: prev.currentQuestionIndex + 1 
    }));
  };

  const resetQuiz = () => {
    setState(initialState);
  };

  const value: QuizContextType = {
    ...state,
    setSessionId,
    setCategory,
    setDifficulty,
    setTotalQuestions,
    setCurrentQuestion,
    incrementScore,
    addAnswer,
    setLoading,
    setError,
    completeQuiz,
    resetQuiz,
    nextQuestion,
  };

  return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>;
};

export const useQuiz = () => {
  const context = useContext(QuizContext);
  if (context === undefined) {
    throw new Error('useQuiz must be used within a QuizProvider');
  }
  return context;
};
