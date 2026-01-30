import pool from './connection';

async function addSubcategoryColumn() {
  console.log('🔄 Adding subcategory column to questions table...');
  
  try {
    await pool.query(`
      ALTER TABLE questions 
      ADD COLUMN IF NOT EXISTS subcategory VARCHAR(100);
    `);
    
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_questions_category_subcategory 
      ON questions(category, subcategory);
    `);
    
    await pool.query(`
      UPDATE questions 
      SET subcategory = 'General' 
      WHERE subcategory IS NULL;
    `);
    
    console.log('✅ Successfully added subcategory column and index');
    console.log('✅ Updated existing questions with default subcategory');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  addSubcategoryColumn()
    .then(() => {
      console.log('✅ Migration completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Migration failed:', error);
      process.exit(1);
    });
}

export default addSubcategoryColumn;