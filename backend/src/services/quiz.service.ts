import questionsRepo from '../repositories/questions.repository';
import leaderboardRepo from '../repositories/leaderboard.repository';
import {
  Question,
  QuizSession,
  QuizAnswer,
  StartQuizRequest,
  SubmitAnswerRequest,
  SubmitAnswerResponse,
  QuizResultsResponse,
  SaveScoreRequest
} from '../types';

// In-memory session storage (replace with Redis in production)
const activeSessions = new Map<string, QuizSession>();

class QuizService {
  /**
   * Shuffle an array using Fisher-Yates algorithm
   */
  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  /**
   * Generate a unique session ID
   */
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  }

  /**
   * Start a new quiz session - UPDATED WITH SUBCATEGORY SUPPORT
   */
  async startQuiz(request: StartQuizRequest): Promise<{ session: QuizSession; firstQuestion: Question }> {
    // Fetch questions based on filters
    let questions: Question[];

    // Use the new advanced filtering
    questions = await questionsRepo.findByFilters({
      category: request.category !== 'All' ? request.category : undefined,
      subcategory: request.subcategory && request.subcategory !== 'All' ? request.subcategory : undefined,
      difficulty: request.difficulty !== 'All' ? request.difficulty : undefined
    });

    if (questions.length === 0) {
      throw new Error('No questions found for the selected filters');
    }

    // Shuffle questions
    const shuffledQuestions = this.shuffleArray(questions);

    // Create session
    const sessionId = this.generateSessionId();
    const session: QuizSession = {
      id: sessionId,
      userId: request.userName,
      category: request.category,
      subcategory: request.subcategory,  // NEW
      difficulty: request.difficulty,
      questions: shuffledQuestions,
      currentIndex: 0,
      score: 0,
      answers: [],
      startedAt: new Date()
    };

    // Store session
    activeSessions.set(sessionId, session);

    return {
      session,
      firstQuestion: this.sanitizeQuestion(shuffledQuestions[0])
    };
  }

  /**
   * Submit an answer and get the next question
   */
  async submitAnswer(request: SubmitAnswerRequest): Promise<SubmitAnswerResponse> {
    const session = activeSessions.get(request.sessionId);
    if (!session) {
      throw new Error('Session not found or expired');
    }

    // Get current question
    const currentQuestion = session.questions[session.currentIndex];
    if (currentQuestion.id !== request.questionId) {
      throw new Error('Question ID mismatch');
    }

    // Check answer
    const isCorrect = this.checkAnswer(request.answer, currentQuestion.answer);
    if (isCorrect) {
      session.score++;
    }

    // Record answer
    const answer: QuizAnswer = {
      questionId: currentQuestion.id,
      question: currentQuestion.question,
      userAnswer: request.answer,
      correctAnswer: currentQuestion.answer,
      isCorrect,
      category: currentQuestion.category,
      subcategory: currentQuestion.subcategory,  // NEW
      difficulty: currentQuestion.difficulty,
      answeredAt: new Date()
    };
    session.answers.push(answer);

    // Move to next question
    session.currentIndex++;

    // Check if quiz is complete
    const isComplete = session.currentIndex >= session.questions.length;
    if (isComplete) {
      session.completedAt = new Date();
    }

    // Update session
    activeSessions.set(request.sessionId, session);

    return {
      isCorrect,
      correctAnswer: currentQuestion.answer,
      currentScore: session.score,
      nextQuestion: isComplete ? undefined : this.sanitizeQuestion(session.questions[session.currentIndex]),
      isComplete
    };
  }

  /**
   * Get quiz results
   */
  async getResults(sessionId: string): Promise<QuizResultsResponse> {
    const session = activeSessions.get(sessionId);
    if (!session) {
      throw new Error('Session not found or expired');
    }

    const percentage = (session.score / session.questions.length) * 100;

    return {
      score: session.score,
      totalQuestions: session.questions.length,
      percentage: Math.round(percentage * 100) / 100,
      answers: session.answers,
      category: session.category,
      subcategory: session.subcategory,  // NEW
      difficulty: session.difficulty
    };
  }

  /**
   * Save score to leaderboard
   */
  async saveScore(request: SaveScoreRequest): Promise<{ rank: number; entry: any }> {
    const session = activeSessions.get(request.sessionId);
    if (!session) {
      throw new Error('Session not found or expired');
    }

    if (!session.completedAt) {
      throw new Error('Quiz not completed yet');
    }

    // Create leaderboard entry
    const entry = await leaderboardRepo.create({
      name: request.name,
      score: session.score,
      totalQuestions: session.questions.length,
      category: session.category,
      subcategory: session.subcategory,  // NEW
      difficulty: session.difficulty
    });

    // Get user rank
    const rank = await leaderboardRepo.getUserRank(
      session.score,
      session.category,
      session.difficulty
    );

    // Clean up session after saving
    activeSessions.delete(request.sessionId);

    return { rank, entry };
  }

  /**
   * Get available categories
   */
  async getCategories(): Promise<string[]> {
    return questionsRepo.getCategories();
  }

  /**
   * NEW: Get subcategories for a category
   */
  async getSubcategories(category: string): Promise<string[]> {
    return questionsRepo.getSubcategories(category);
  }

  /**
   * NEW: Get full category structure
   */
  async getCategoryStructure() {
    return questionsRepo.getCategoryStructure();
  }

  /**
   * Check if an answer is correct
   */
  private checkAnswer(userAnswer: string, correctAnswer: string): boolean {
    return userAnswer.trim().toLowerCase() === correctAnswer.trim().toLowerCase();
  }

  /**
   * Remove the correct answer from a question (for sending to client)
   */
  private sanitizeQuestion(question: Question): Question {
    return {
      ...question,
      answer: '' // Don't send the correct answer to the client
    };
  }

  /**
   * Clean up expired sessions (call this periodically)
   */
  cleanupExpiredSessions(maxAgeMs: number = 3600000): number {
    let cleaned = 0;
    const now = Date.now();
    
    for (const [sessionId, session] of activeSessions.entries()) {
      const age = now - session.startedAt.getTime();
      if (age > maxAgeMs) {
        activeSessions.delete(sessionId);
        cleaned++;
      }
    }
    
    return cleaned;
  }
}

export default new QuizService();
