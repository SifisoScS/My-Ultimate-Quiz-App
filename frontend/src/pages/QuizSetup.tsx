import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Sparkles } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { useQuiz } from '../contexts/QuizContext';
import { quizApi } from '../services/api';

export const QuizSetup: React.FC = () => {
  const navigate = useNavigate();
  const { setCategory, setDifficulty, setLoading, setError } = useQuiz();

  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  
  // Add state for subcategories
  const [subcategories, setSubcategories] = useState<string[]>([]);
  const [selectedSubcategory, setSelectedSubcategory] = useState('All');

  const difficulties = ['All', 'Easy', 'Medium', 'Hard'];

  useEffect(() => {
    loadCategories();
  }, []);

  // Fetch subcategories when category changes
  useEffect(() => {
    if (selectedCategory && selectedCategory !== 'All') {
      loadSubcategories(selectedCategory);
    } else {
      setSubcategories([]);
      setSelectedSubcategory('All');
    }
  }, [selectedCategory]);

  const loadCategories = async () => {
    try {
      const cats = await quizApi.getCategories();
      setCategories(['All', ...cats]);
    } catch (err) {
      console.error('Failed to load categories:', err);
      setError('Failed to load categories');
    } finally {
      setIsLoadingCategories(false);
    }
  };

  const loadSubcategories = async (category: string) => {
    try {
      const response = await fetch(`/api/quiz/subcategories/${category}`);
      const data = await response.json();
      setSubcategories(['All', ...data.subcategories]);
      setSelectedSubcategory('All'); // Reset to 'All' when category changes
    } catch (err) {
      console.error('Failed to load subcategories:', err);
    }
  };

  const handleStartQuiz = async () => {
    setLoading(true);
    setError(null);

    try {
      setCategory(selectedCategory);
      setDifficulty(selectedDifficulty);
      
      // Pass subcategory if selected
      const subcategory = selectedCategory !== 'All' && selectedSubcategory !== 'All' 
        ? selectedSubcategory 
        : undefined;
      
      const response = await quizApi.startQuiz(
        selectedCategory,
        selectedDifficulty,
        subcategory
      );
      navigate('/quiz');
    } catch (err) {
      setError('Failed to start quiz');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-blue-50 to-indigo-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <div className="bg-white p-4 rounded-full shadow-lg">
              <Sparkles className="w-12 h-12 text-primary-600" />
            </div>
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Sifiso's Ultimate Quiz
          </h1>
          <p className="text-xl text-gray-600">
            Test your knowledge across various topics and difficulty levels
          </p>
        </div>

        <Card className="max-w-2xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <BookOpen className="w-8 h-8 text-primary-600" />
            <h2 className="text-3xl font-bold text-gray-900">Setup Your Quiz</h2>
          </div>

          <div className="space-y-6">
            {/* Category Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Select Category
              </label>
              {isLoadingCategories ? (
                <div className="animate-pulse h-12 bg-gray-200 rounded-lg"></div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={clsx(
                        'p-4 rounded-lg border-2 font-medium transition-all',
                        selectedCategory === cat
                          ? 'border-primary-600 bg-primary-50 text-primary-700'
                          : 'border-gray-200 hover:border-gray-300 text-gray-700'
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Subcategory Selection - Only show if category is selected */}
            {selectedCategory && selectedCategory !== 'All' && subcategories.length > 0 && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Select Subcategory (Optional)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {subcategories.map((subcat) => (
                    <button
                      key={subcat}
                      onClick={() => setSelectedSubcategory(subcat)}
                      className={clsx(
                        'p-3 rounded-lg border-2 font-medium transition-all text-sm',
                        selectedSubcategory === subcat
                          ? 'border-primary-600 bg-primary-50 text-primary-700'
                          : 'border-gray-200 hover:border-gray-300 text-gray-700'
                      )}
                    >
                      {subcat}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Difficulty Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Select Difficulty
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {difficulties.map((diff) => (
                  <button
                    key={diff}
                    onClick={() => setSelectedDifficulty(diff)}
                    className={clsx(
                      'p-4 rounded-lg border-2 font-medium transition-all',
                      selectedDifficulty === diff
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-gray-200 hover:border-gray-300 text-gray-700'
                    )}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            {/* Start Button */}
            <div className="pt-6">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={handleStartQuiz}
                disabled={isLoadingCategories}
              >
                Start Quiz
              </Button>
            </div>
          </div>
        </Card>

        {/* Footer */}
        <div className="text-center mt-8">
          <a
            href="https://www.linkedin.com/in/sifisoshezi/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            Powered by Sifiso
          </a>
        </div>
      </div>
    </div>
  );
};

// Utility function for conditional classNames
function clsx(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}