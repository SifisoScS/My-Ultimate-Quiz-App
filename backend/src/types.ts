// Core domain types - UPDATED WITH SUBCATEGORY
export interface Question {
  id: string;
  question: string;
  options: string[];
  answer: string;
  category: string;
  subcategory?: string;  // NEW: Optional subcategory for more specific organization
  difficulty: 'Easy' | 'Medium' | 'Hard';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface QuizSession {
  id: string;
  userId?: string;
  category: string;
  subcategory?: string;  // NEW: Filter by subcategory
  difficulty: string;
  questions: Question[];
  currentIndex: number;
  score: number;
  answers: QuizAnswer[];
  startedAt: Date;
  completedAt?: Date;
}

export interface QuizAnswer {
  questionId: string;
  question: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  category: string;
  subcategory?: string;  // NEW: Track subcategory in answers
  difficulty: string;
  answeredAt: Date;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  score: number;
  totalQuestions: number;
  category: string;
  subcategory?: string;  // NEW: Leaderboard can be filtered by subcategory
  difficulty: string;
  completedAt: Date;
}

// API request/response types
export interface StartQuizRequest {
  category: string;
  subcategory?: string;  // NEW: Optional subcategory filter
  difficulty: string;
  userName?: string;
}

export interface SubmitAnswerRequest {
  sessionId: string;
  questionId: string;
  answer: string;
}

export interface SubmitAnswerResponse {
  isCorrect: boolean;
  correctAnswer: string;
  currentScore: number;
  nextQuestion?: Question;
  isComplete: boolean;
}

export interface QuizResultsResponse {
  score: number;
  totalQuestions: number;
  percentage: number;
  answers: QuizAnswer[];
  category: string;
  subcategory?: string;  // NEW
  difficulty: string;
}

export interface SaveScoreRequest {
  sessionId: string;
  name: string;
}

// NEW: Category structure with subcategories
export interface CategoryStructure {
  name: string;
  subcategories: string[];
  questionCount: number;
}

// Database models
export interface QuestionRow {
  id: string;
  question: string;
  options: string; // JSON string
  answer: string;
  category: string;
  subcategory?: string;  // NEW
  difficulty: string;
  created_at: Date;
  updated_at: Date;
}

export interface LeaderboardRow {
  id: string;
  name: string;
  score: number;
  total_questions: number;
  category: string;
  subcategory?: string;  // NEW
  difficulty: string;
  completed_at: Date;
}
