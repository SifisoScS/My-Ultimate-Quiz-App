import fs from 'fs';
import { parse } from 'csv-parse/sync';
import questionsRepo from '../repositories/questions.repository';
import { Question } from '../types';

async function seedFromCSV(csvPath: string) {
  console.log(`📥 Reading questions from ${csvPath}...`);

  try {
    // Read CSV file
    const fileContent = fs.readFileSync(csvPath, 'utf-8');
    
    // Parse CSV
    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true
    });

    console.log(`Found ${records.length} questions in CSV`);

    // Transform records to Question format
    const questions: Omit<Question, 'id' | 'createdAt' | 'updatedAt'>[] = records.map((record: any) => {
      // Parse options - handle both comma-separated and already-array formats
      let options: string[];
      if (typeof record.options === 'string') {
        options = record.options.split(',').map((opt: string) => opt.trim());
      } else {
        options = record.options;
      }

      return {
        question: record.question,
        options,
        answer: record.answer.trim(),
        category: record.category,
        difficulty: record.difficulty as 'Easy' | 'Medium' | 'Hard'
      };
    });

    // Validate questions
    const invalid = questions.filter(q => 
      !q.question || 
      !q.options || 
      q.options.length === 0 || 
      !q.answer || 
      !q.category || 
      !['Easy', 'Medium', 'Hard'].includes(q.difficulty)
    );

    if (invalid.length > 0) {
      console.warn(`⚠️  Found ${invalid.length} invalid questions. Skipping them.`);
      console.warn('Invalid questions:', invalid);
    }

    const validQuestions = questions.filter(q => 
      q.question && 
      q.options && 
      q.options.length > 0 && 
      q.answer && 
      q.category && 
      ['Easy', 'Medium', 'Hard'].includes(q.difficulty)
    );

    // Check current question count
    const currentCount = await questionsRepo.count();
    console.log(`Current questions in database: ${currentCount}`);

    // Insert questions in batches
    console.log(`📝 Inserting ${validQuestions.length} valid questions...`);
    await questionsRepo.createMany(validQuestions);

    const newCount = await questionsRepo.count();
    console.log(`✅ Seeding complete! Total questions in database: ${newCount}`);

    // Show summary by category
    const categories = await questionsRepo.getCategories();
    console.log('\n📊 Questions by category:');
    for (const category of categories) {
      const categoryQuestions = await questionsRepo.findByCategory(category);
      console.log(`  - ${category}: ${categoryQuestions.length}`);
    }

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  }
}

// Run seeding if this file is executed directly
if (require.main === module) {
  const csvPath = process.argv[2] || './data/questions.csv';
  
  seedFromCSV(csvPath)
    .then(() => {
      console.log('\n✅ Seeding completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Seeding failed:', error);
      process.exit(1);
    });
}

export default seedFromCSV;
