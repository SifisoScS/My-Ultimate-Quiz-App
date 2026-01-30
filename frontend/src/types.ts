// Mirrors backend types for type safety across the stack
export interface Question {
  id: string;
  question: string;
  options: string[];
  answer: string;
  category: string;
  subcategory?: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface QuizAnswer {
  questionId: string;
  question: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  category: string;
  subcategory?: string;
  difficulty: string;
  answeredAt: Date;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  score: number;
  totalQuestions: number;
  category: string;
  subcategory?: string;
  difficulty: string;
  completedAt: Date;
}

export interface StartQuizResponse {
  sessionId: string;
  totalQuestions: number;
  category: string;
  subcategory?: string;
  difficulty: string;
  firstQuestion: Question;
}

export interface SubmitAnswerResponse {
  isCorrect: boolean;
  correctAnswer: string;
  currentScore: number;
  nextQuestion?: Question;
  isComplete: boolean;
}

export interface QuizResults {
  score: number;
  totalQuestions: number;
  percentage: number;
  answers: QuizAnswer[];
  category: string;
  subcategory?: string;
  difficulty: string;
}

export interface SaveScoreResponse {
  rank: number;
  entry: LeaderboardEntry;
}
