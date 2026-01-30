import { query } from '../db/connection';
import { LeaderboardEntry, LeaderboardRow } from '../types';

export class LeaderboardRepository {
  private mapRowToEntry(row: LeaderboardRow): LeaderboardEntry {
    return {
      id: row.id,
      name: row.name,
      score: row.score,
      totalQuestions: row.total_questions,
      category: row.category,
      difficulty: row.difficulty,
      completedAt: row.completed_at
    };
  }

  async findAll(limit: number = 100): Promise<LeaderboardEntry[]> {
    const rows = await query<LeaderboardRow>(
      'SELECT * FROM leaderboard ORDER BY score DESC, completed_at ASC LIMIT $1',
      [limit]
    );
    return rows.map(this.mapRowToEntry);
  }

  async findTopByCategory(category: string, limit: number = 10): Promise<LeaderboardEntry[]> {
    const rows = await query<LeaderboardRow>(
      'SELECT * FROM leaderboard WHERE category = $1 ORDER BY score DESC, completed_at ASC LIMIT $2',
      [category, limit]
    );
    return rows.map(this.mapRowToEntry);
  }

  async findTopByDifficulty(difficulty: string, limit: number = 10): Promise<LeaderboardEntry[]> {
    const rows = await query<LeaderboardRow>(
      'SELECT * FROM leaderboard WHERE difficulty = $1 ORDER BY score DESC, completed_at ASC LIMIT $2',
      [difficulty, limit]
    );
    return rows.map(this.mapRowToEntry);
  }

  async findTopByCategoryAndDifficulty(
    category: string,
    difficulty: string,
    limit: number = 10
  ): Promise<LeaderboardEntry[]> {
    const rows = await query<LeaderboardRow>(
      `SELECT * FROM leaderboard 
       WHERE category = $1 AND difficulty = $2 
       ORDER BY score DESC, completed_at ASC 
       LIMIT $3`,
      [category, difficulty, limit]
    );
    return rows.map(this.mapRowToEntry);
  }

  async create(entry: Omit<LeaderboardEntry, 'id' | 'completedAt'>): Promise<LeaderboardEntry> {
    const rows = await query<LeaderboardRow>(
      `INSERT INTO leaderboard (name, score, total_questions, category, difficulty)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [entry.name, entry.score, entry.totalQuestions, entry.category, entry.difficulty]
    );
    return this.mapRowToEntry(rows[0]);
  }

  async getUserRank(score: number, category: string, difficulty: string): Promise<number> {
    const rows = await query<{ rank: string }>(
      `SELECT COUNT(*) + 1 as rank 
       FROM leaderboard 
       WHERE category = $1 AND difficulty = $2 AND score > $3`,
      [category, difficulty, score]
    );
    return parseInt(rows[0].rank, 10);
  }

  async getStats(category?: string, difficulty?: string) {
    let sql = 'SELECT COUNT(*) as total_entries, AVG(score) as avg_score, MAX(score) as high_score FROM leaderboard';
    const params: any[] = [];
    const conditions: string[] = [];

    if (category) {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }
    if (difficulty) {
      params.push(difficulty);
      conditions.push(`difficulty = $${params.length}`);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    const rows = await query<{
      total_entries: string;
      avg_score: string;
      high_score: number;
    }>(sql, params);

    return {
      totalEntries: parseInt(rows[0].total_entries, 10),
      avgScore: parseFloat(rows[0].avg_score) || 0,
      highScore: rows[0].high_score || 0
    };
  }
}

export default new LeaderboardRepository();
