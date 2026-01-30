import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, CheckCircle, XCircle, RotateCcw, Home } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Leaderboard } from '../components/Leaderboard';
import { useQuiz } from '../contexts/QuizContext';
import { quizApi } from '../services/api';

export const Results: React.FC = () => {
  const navigate = useNavigate();
  const { sessionId, score, totalQuestions, answers, category, difficulty, resetQuiz } = useQuiz();

  const [userName, setUserName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [rank, setRank] = useState<number | null>(null);

  const percentage = Math.round((score / totalQuestions) * 100);

  const handleSaveScore = async () => {
    if (!userName.trim() || !sessionId) return;

    setIsSaving(true);
    try {
      const response = await quizApi.saveScore(sessionId, userName.trim());
      setRank(response.rank);
      setSaved(true);
    } catch (err) {
      console.error('Failed to save score:', err);
      alert('Failed to save score. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRestart = () => {
    resetQuiz();
    navigate('/');
  };

  const getPerformanceMessage = () => {
    if (percentage === 100) return { text: 'Perfect Score! 🏆', color: 'text-yellow-600' };
    if (percentage >= 80) return { text: 'Excellent! 🎉', color: 'text-green-600' };
    if (percentage >= 60) return { text: 'Good Job! 👍', color: 'text-blue-600' };
    if (percentage >= 40) return { text: 'Not Bad! 💪', color: 'text-orange-600' };
    return { text: 'Keep Trying! 📚', color: 'text-red-600' };
  };

  const performance = getPerformanceMessage();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-blue-50 to-indigo-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Results Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Score Card */}
            <Card>
              <div className="text-center mb-8">
                <div className="flex justify-center mb-4">
                  <div className="bg-primary-100 p-6 rounded-full">
                    <Trophy className="w-16 h-16 text-primary-600" />
                  </div>
                </div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">Quiz Complete!</h1>
                <p className={`text-2xl font-semibold ${performance.color}`}>
                  {performance.text}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Score</p>
                  <p className="text-3xl font-bold text-primary-600">
                    {score}/{totalQuestions}
                  </p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Percentage</p>
                  <p className="text-3xl font-bold text-primary-600">{percentage}%</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Correct</p>
                  <p className="text-3xl font-bold text-success">{score}</p>
                </div>
              </div>

              {/* Save Score Section */}
              {!saved ? (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Save Your Score to Leaderboard
                  </h3>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="Enter your name"
                      className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-primary-600 focus:outline-none"
                      maxLength={50}
                    />
                    <Button
                      variant="primary"
                      onClick={handleSaveScore}
                      disabled={!userName.trim() || isSaving}
                      isLoading={isSaving}
                    >
                      Save
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="border-t pt-6">
                  <div className="bg-green-50 text-green-800 p-4 rounded-lg flex items-center gap-3">
                    <CheckCircle className="w-6 h-6" />
                    <div>
                      <p className="font-semibold">Score saved successfully! 🎉</p>
                      {rank && <p className="text-sm">You ranked #{rank}!</p>}
                    </div>
                  </div>
                </div>
              )}
            </Card>

            {/* Answer Review */}
            <Card>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Answer Review</h2>
              <div className="space-y-4">
                {answers.map((answer, index) => (
                  <div
                    key={index}
                    className={clsx(
                      'p-4 rounded-lg border-2',
                      answer.isCorrect
                        ? 'border-success bg-green-50'
                        : 'border-error bg-red-50'
                    )}
                  >
                    <div className="flex items-start gap-3 mb-2">
                      {answer.isCorrect ? (
                        <CheckCircle className="w-5 h-5 text-success flex-shrink-0 mt-1" />
                      ) : (
                        <XCircle className="w-5 h-5 text-error flex-shrink-0 mt-1" />
                      )}
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900 mb-1">
                          Question {index + 1}: {answer.question}
                        </p>
                        <div className="text-sm space-y-1">
                          <p>
                            <span className="font-medium">Your answer:</span>{' '}
                            <span className={answer.isCorrect ? 'text-success' : 'text-error'}>
                              {answer.userAnswer}
                            </span>
                          </p>
                          {!answer.isCorrect && (
                            <p>
                              <span className="font-medium">Correct answer:</span>{' '}
                              <span className="text-success">{answer.correctAnswer}</span>
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <Button variant="primary" onClick={handleRestart} className="flex-1">
                <RotateCcw className="w-5 h-5 mr-2" />
                Take Another Quiz
              </Button>
              <Button variant="outline" onClick={() => navigate('/')} className="flex-1">
                <Home className="w-5 h-5 mr-2" />
                Home
              </Button>
            </div>
          </div>

          {/* Leaderboard Section */}
          <div className="lg:col-span-1">
            <Leaderboard category={category} difficulty={difficulty} limit={10} />
          </div>
        </div>
      </div>
    </div>
  );
};

function clsx(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
