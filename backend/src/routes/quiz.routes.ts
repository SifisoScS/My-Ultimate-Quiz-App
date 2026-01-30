import { Router, Request, Response } from 'express';
import quizService from '../services/quiz.service';
import leaderboardRepo from '../repositories/leaderboard.repository';
import { StartQuizRequest, SubmitAnswerRequest, SaveScoreRequest } from '../types';

const router = Router();

/**
 * GET /api/quiz/categories
 * Get all available categories
 */
router.get('/categories', async (req: Request, res: Response) => {
  try {
    const categories = await quizService.getCategories();
    res.json({ categories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

/**
 * NEW: GET /api/quiz/subcategories/:category
 * Get subcategories for a specific category
 */
router.get('/subcategories/:category', async (req: Request, res: Response) => {
  try {
    const { category } = req.params;
    const subcategories = await quizService.getSubcategories(category);
    res.json({ subcategories });
  } catch (error) {
    console.error('Error fetching subcategories:', error);
    res.status(500).json({ error: 'Failed to fetch subcategories' });
  }
});

/**
 * NEW: GET /api/quiz/category-structure
 * Get full category structure with subcategories and counts
 */
router.get('/category-structure', async (req: Request, res: Response) => {
  try {
    const structure = await quizService.getCategoryStructure();
    res.json({ structure });
  } catch (error) {
    console.error('Error fetching category structure:', error);
    res.status(500).json({ error: 'Failed to fetch category structure' });
  }
});

/**
 * POST /api/quiz/start
 * Start a new quiz session - UPDATED TO SUPPORT SUBCATEGORY
 */
router.post('/start', async (req: Request, res: Response) => {
  try {
    const { category, subcategory, difficulty, userName } = req.body as StartQuizRequest;

    if (!category || !difficulty) {
      return res.status(400).json({ error: 'Category and difficulty are required' });
    }

    const result = await quizService.startQuiz({ category, subcategory, difficulty, userName });
    
    res.json({
      sessionId: result.session.id,
      totalQuestions: result.session.questions.length,
      category: result.session.category,
      subcategory: result.session.subcategory,  // NEW
      difficulty: result.session.difficulty,
      firstQuestion: result.firstQuestion
    });
  } catch (error: any) {
    console.error('Error starting quiz:', error);
    res.status(500).json({ error: error.message || 'Failed to start quiz' });
  }
});

/**
 * POST /api/quiz/answer
 * Submit an answer and get the next question
 */
router.post('/answer', async (req: Request, res: Response) => {
  try {
    const { sessionId, questionId, answer } = req.body as SubmitAnswerRequest;

    if (!sessionId || !questionId || !answer) {
      return res.status(400).json({ error: 'Session ID, question ID, and answer are required' });
    }

    const result = await quizService.submitAnswer({ sessionId, questionId, answer });
    res.json(result);
  } catch (error: any) {
    console.error('Error submitting answer:', error);
    res.status(400).json({ error: error.message || 'Failed to submit answer' });
  }
});

/**
 * GET /api/quiz/results/:sessionId
 * Get quiz results
 */
router.get('/results/:sessionId', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const results = await quizService.getResults(sessionId);
    res.json(results);
  } catch (error: any) {
    console.error('Error fetching results:', error);
    res.status(404).json({ error: error.message || 'Session not found' });
  }
});

/**
 * POST /api/quiz/save-score
 * Save score to leaderboard
 */
router.post('/save-score', async (req: Request, res: Response) => {
  try {
    const { sessionId, name } = req.body as SaveScoreRequest;

    if (!sessionId || !name) {
      return res.status(400).json({ error: 'Session ID and name are required' });
    }

    const result = await quizService.saveScore({ sessionId, name });
    res.json(result);
  } catch (error: any) {
    console.error('Error saving score:', error);
    res.status(400).json({ error: error.message || 'Failed to save score' });
  }
});

/**
 * GET /api/leaderboard
 * Get leaderboard entries - UPDATED TO SUPPORT SUBCATEGORY FILTER
 */
router.get('/leaderboard', async (req: Request, res: Response) => {
  try {
    const { category, subcategory, difficulty, limit } = req.query;
    let entries;

    if (category && category !== 'All' && difficulty && difficulty !== 'All') {
      entries = await leaderboardRepo.findTopByCategoryAndDifficulty(
        category as string,
        difficulty as string,
        parseInt(limit as string) || 10
      );
    } else if (category && category !== 'All') {
      entries = await leaderboardRepo.findTopByCategory(
        category as string,
        parseInt(limit as string) || 10
      );
    } else if (difficulty && difficulty !== 'All') {
      entries = await leaderboardRepo.findTopByDifficulty(
        difficulty as string,
        parseInt(limit as string) || 10
      );
    } else {
      entries = await leaderboardRepo.findAll(parseInt(limit as string) || 10);
    }

    // Filter by subcategory if provided (client-side filtering for now)
    if (subcategory && subcategory !== 'All') {
      entries = entries.filter(e => e.subcategory === subcategory);
    }

    res.json({ entries });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

/**
 * GET /api/leaderboard/stats
 * Get leaderboard statistics
 */
router.get('/leaderboard/stats', async (req: Request, res: Response) => {
  try {
    const { category, difficulty } = req.query;
    const stats = await leaderboardRepo.getStats(
      category as string | undefined,
      difficulty as string | undefined
    );
    res.json(stats);
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

export default router;
