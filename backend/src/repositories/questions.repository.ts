import { query } from '../db/connection';
import { Question, QuestionRow, CategoryStructure } from '../types';

export class QuestionsRepository {
  // Convert database row to domain model
  private mapRowToQuestion(row: QuestionRow): Question {
    return {
      id: row.id,
      question: row.question,
      options: typeof row.options === 'string' ? JSON.parse(row.options) : row.options,
      answer: row.answer,
      category: row.category,
      subcategory: row.subcategory,  // NEW
      difficulty: row.difficulty as 'Easy' | 'Medium' | 'Hard',
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  async findAll(): Promise<Question[]> {
    const rows = await query<QuestionRow>('SELECT * FROM questions ORDER BY created_at DESC');
    return rows.map(this.mapRowToQuestion);
  }

  async findById(id: string): Promise<Question | null> {
    const rows = await query<QuestionRow>('SELECT * FROM questions WHERE id = $1', [id]);
    return rows.length > 0 ? this.mapRowToQuestion(rows[0]) : null;
  }

  async findByCategory(category: string): Promise<Question[]> {
    const rows = await query<QuestionRow>(
      'SELECT * FROM questions WHERE category = $1',
      [category]
    );
    return rows.map(this.mapRowToQuestion);
  }

  // NEW: Find by category and subcategory
  async findByCategoryAndSubcategory(category: string, subcategory: string): Promise<Question[]> {
    const rows = await query<QuestionRow>(
      'SELECT * FROM questions WHERE category = $1 AND subcategory = $2',
      [category, subcategory]
    );
    return rows.map(this.mapRowToQuestion);
  }

  async findByDifficulty(difficulty: string): Promise<Question[]> {
    const rows = await query<QuestionRow>(
      'SELECT * FROM questions WHERE difficulty = $1',
      [difficulty]
    );
    return rows.map(this.mapRowToQuestion);
  }

  // UPDATED: Now supports subcategory filter
  async findByCategoryAndDifficulty(category: string, difficulty: string, subcategory?: string): Promise<Question[]> {
    let sql = 'SELECT * FROM questions WHERE category = $1 AND difficulty = $2';
    const params: any[] = [category, difficulty];
    
    if (subcategory) {
      sql += ' AND subcategory = $3';
      params.push(subcategory);
    }
    
    const rows = await query<QuestionRow>(sql, params);
    return rows.map(this.mapRowToQuestion);
  }

  // UPDATED: Advanced filtering with all options
  async findByFilters(filters: {
    category?: string;
    subcategory?: string;
    difficulty?: string;
  }): Promise<Question[]> {
    const conditions: string[] = [];
    const params: any[] = [];
    let paramCounter = 1;

    if (filters.category && filters.category !== 'All') {
      conditions.push(`category = $${paramCounter++}`);
      params.push(filters.category);
    }

    if (filters.subcategory && filters.subcategory !== 'All') {
      conditions.push(`subcategory = $${paramCounter++}`);
      params.push(filters.subcategory);
    }

    if (filters.difficulty && filters.difficulty !== 'All') {
      conditions.push(`difficulty = $${paramCounter++}`);
      params.push(filters.difficulty);
    }

    const sql = conditions.length > 0
      ? `SELECT * FROM questions WHERE ${conditions.join(' AND ')}`
      : 'SELECT * FROM questions';

    const rows = await query<QuestionRow>(sql, params);
    return rows.map(this.mapRowToQuestion);
  }

  async findByIds(ids: string[]): Promise<Question[]> {
    if (ids.length === 0) return [];
    
    const rows = await query<QuestionRow>(
      'SELECT * FROM questions WHERE id = ANY($1::uuid[])',
      [ids]
    );
    return rows.map(this.mapRowToQuestion);
  }

  async getCategories(): Promise<string[]> {
    const rows = await query<{ category: string }>(
      'SELECT DISTINCT category FROM questions ORDER BY category'
    );
    return rows.map(row => row.category);
  }

  // NEW: Get subcategories for a specific category
  async getSubcategories(category: string): Promise<string[]> {
    const rows = await query<{ subcategory: string }>(
      'SELECT DISTINCT subcategory FROM questions WHERE category = $1 AND subcategory IS NOT NULL ORDER BY subcategory',
      [category]
    );
    return rows.map(row => row.subcategory);
  }

  // NEW: Get full category structure with subcategories
  async getCategoryStructure(): Promise<CategoryStructure[]> {
    const categories = await this.getCategories();
    const structure: CategoryStructure[] = [];

    for (const category of categories) {
      const subcategories = await this.getSubcategories(category);
      const questions = await this.findByCategory(category);
      
      structure.push({
        name: category,
        subcategories: subcategories.length > 0 ? subcategories : ['General'],
        questionCount: questions.length
      });
    }

    return structure;
  }

  async create(question: Omit<Question, 'id' | 'createdAt' | 'updatedAt'>): Promise<Question> {
    const rows = await query<QuestionRow>(
      `INSERT INTO questions (question, options, answer, category, subcategory, difficulty)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        question.question,
        JSON.stringify(question.options),
        question.answer,
        question.category,
        question.subcategory || 'General',  // Default to 'General' if not provided
        question.difficulty
      ]
    );
    return this.mapRowToQuestion(rows[0]);
  }

  async createMany(questions: Omit<Question, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<number> {
    if (questions.length === 0) return 0;

    const values: any[] = [];
    const placeholders: string[] = [];
    
    questions.forEach((q, i) => {
      const offset = i * 6;  // Now 6 fields instead of 5
      placeholders.push(
        `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5}, $${offset + 6})`
      );
      values.push(
        q.question,
        JSON.stringify(q.options),
        q.answer,
        q.category,
        q.subcategory || 'General',  // Default subcategory
        q.difficulty
      );
    });

    await query(
      `INSERT INTO questions (question, options, answer, category, subcategory, difficulty)
       VALUES ${placeholders.join(', ')}`,
      values
    );

    return questions.length;
  }

  async update(id: string, updates: Partial<Omit<Question, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Question | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCounter = 1;

    if (updates.question) {
      fields.push(`question = $${paramCounter++}`);
      values.push(updates.question);
    }
    if (updates.options) {
      fields.push(`options = $${paramCounter++}`);
      values.push(JSON.stringify(updates.options));
    }
    if (updates.answer) {
      fields.push(`answer = $${paramCounter++}`);
      values.push(updates.answer);
    }
    if (updates.category) {
      fields.push(`category = $${paramCounter++}`);
      values.push(updates.category);
    }
    if (updates.subcategory !== undefined) {  // NEW
      fields.push(`subcategory = $${paramCounter++}`);
      values.push(updates.subcategory);
    }
    if (updates.difficulty) {
      fields.push(`difficulty = $${paramCounter++}`);
      values.push(updates.difficulty);
    }

    if (fields.length === 0) return this.findById(id);

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const rows = await query<QuestionRow>(
      `UPDATE questions SET ${fields.join(', ')} WHERE id = $${paramCounter} RETURNING *`,
      values
    );

    return rows.length > 0 ? this.mapRowToQuestion(rows[0]) : null;
  }

  async delete(id: string): Promise<boolean> {
    const result = await query('DELETE FROM questions WHERE id = $1', [id]);
    return (result as any).rowCount > 0;
  }

  async count(filters?: { category?: string; subcategory?: string; difficulty?: string }): Promise<number> {
    if (!filters) {
      const rows = await query<{ count: string }>('SELECT COUNT(*) as count FROM questions');
      return parseInt(rows[0].count, 10);
    }

    const conditions: string[] = [];
    const params: any[] = [];
    let paramCounter = 1;

    if (filters.category) {
      conditions.push(`category = $${paramCounter++}`);
      params.push(filters.category);
    }
    if (filters.subcategory) {
      conditions.push(`subcategory = $${paramCounter++}`);
      params.push(filters.subcategory);
    }
    if (filters.difficulty) {
      conditions.push(`difficulty = $${paramCounter++}`);
      params.push(filters.difficulty);
    }

    const sql = conditions.length > 0
      ? `SELECT COUNT(*) as count FROM questions WHERE ${conditions.join(' AND ')}`
      : 'SELECT COUNT(*) as count FROM questions';

    const rows = await query<{ count: string }>(sql, params);
    return parseInt(rows[0].count, 10);
  }
}

export default new QuestionsRepository();
