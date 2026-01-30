import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Loader } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { useQuiz } from '../contexts/QuizContext';
import { quizApi } from '../services/api';

export const Quiz: React.FC = () => {
  const navigate = useNavigate();
  const {
    sessionId,
    category,
    difficulty,
    currentQuestion,
    currentQuestionIndex,
    totalQuestions,
    score,
    setSessionId,
    setTotalQuestions,
    setCurrentQuestion,
    addAnswer,
    incrementScore,
    nextQuestion,
    completeQuiz,
    setLoading,
    setError,
  } = useQuiz();

  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    show: boolean;
    isCorrect: boolean;
    correctAnswer: string;
  } | null>(null);

  useEffect(() => {
    if (!sessionId) {
      startNewQuiz();
    }
  }, []);

  const startNewQuiz = async () => {
    setLoading(true);
    try {
      const response = await quizApi.startQuiz(category, difficulty);
      setSessionId(response.sessionId);
      setTotalQuestions(response.totalQuestions);
      setCurrentQuestion(response.firstQuestion);
    } catch (err) {
      setError('Failed to start quiz');
      console.error(err);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!selectedAnswer || !currentQuestion || !sessionId) return;

    setIsSubmitting(true);
    try {
      const response = await quizApi.submitAnswer(
        sessionId,
        currentQuestion.id,
        selectedAnswer
      );

      // Show feedback
      setFeedback({
        show: true,
        isCorrect: response.isCorrect,
        correctAnswer: response.correctAnswer,
      });

      // Update state
      if (response.isCorrect) {
        incrementScore();
      }

      addAnswer({
        questionId: currentQuestion.id,
        question: currentQuestion.question,
        userAnswer: selectedAnswer,
        correctAnswer: response.correctAnswer,
        isCorrect: response.isCorrect,
        category: currentQuestion.category,
        difficulty: currentQuestion.difficulty,
        answeredAt: new Date(),
      });

      // Wait before moving to next question
      setTimeout(() => {
        if (response.isComplete) {
          navigate('/results');
        } else {
          setCurrentQuestion(response.nextQuestion!);
          nextQuestion();
          setSelectedAnswer(null);
          setFeedback(null);
        }
      }, 1500);
    } catch (err) {
      setError('Failed to submit answer');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!currentQuestion) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="w-12 h-12 animate-spin text-primary-600" />
      </div>
    );
  }

  const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-blue-50 to-indigo-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm font-medium text-gray-700 mb-2">
            <span>
              Question {currentQuestionIndex + 1} of {totalQuestions}
            </span>
            <span>
              Score: {score}/{currentQuestionIndex}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className="bg-primary-600 h-full transition-all duration-300 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        <Card>
          <div className="mb-6">
            <div className="flex gap-2 mb-4">
              <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium">
                {currentQuestion.category}
              </span>
              <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                {currentQuestion.difficulty}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              {currentQuestion.question}
            </h2>
          </div>

          {/* Answer Options */}
          <div className="space-y-3 mb-8">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => !feedback && setSelectedAnswer(option)}
                disabled={!!feedback || isSubmitting}
                className={clsx(
                  'w-full p-4 rounded-lg border-2 text-left font-medium transition-all',
                  selectedAnswer === option && !feedback
                    ? 'border-primary-600 bg-primary-50 text-primary-700'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700',
                  feedback && option === feedback.correctAnswer
                    ? 'border-success bg-green-50 text-green-700'
                    : feedback && option === selectedAnswer && !feedback.isCorrect
                    ? 'border-error bg-red-50 text-red-700'
                    : '',
                  (feedback || isSubmitting) && 'cursor-not-allowed opacity-75'
                )}
              >
                <div className="flex items-center justify-between">
                  <span>{option}</span>
                  {feedback && option === feedback.correctAnswer && (
                    <CheckCircle className="w-5 h-5 text-success" />
                  )}
                  {feedback && option === selectedAnswer && !feedback.isCorrect && (
                    <XCircle className="w-5 h-5 text-error" />
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Feedback Message */}
          {feedback && (
            <div
              className={clsx(
                'p-4 rounded-lg mb-6 flex items-center gap-3',
                feedback.isCorrect ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
              )}
            >
              {feedback.isCorrect ? (
                <>
                  <CheckCircle className="w-6 h-6 flex-shrink-0" />
                  <span className="font-semibold">Correct! Well done! 🎉</span>
                </>
              ) : (
                <>
                  <XCircle className="w-6 h-6 flex-shrink-0" />
                  <span className="font-semibold">
                    Wrong! The correct answer is: {feedback.correctAnswer}
                  </span>
                </>
              )}
            </div>
          )}

          {/* Submit Button */}
          {!feedback && (
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={handleSubmitAnswer}
              disabled={!selectedAnswer || isSubmitting}
              isLoading={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Answer'}
            </Button>
          )}
        </Card>
      </div>
    </div>
  );
};

function clsx(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
