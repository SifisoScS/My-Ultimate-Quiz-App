import React, { useEffect, useState } from 'react';
import { Trophy, Medal, Award } from 'lucide-react';
import { quizApi } from '../services/api';
import { LeaderboardEntry } from '../types';
import { Card } from './Card';

interface LeaderboardProps {
  category?: string;
  difficulty?: string;
  limit?: number;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({
  category = 'All',
  difficulty = 'All',
  limit = 10,
}) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadLeaderboard();
  }, [category, difficulty]);

  const loadLeaderboard = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await quizApi.getLeaderboard(
        category !== 'All' ? category : undefined,
        difficulty !== 'All' ? difficulty : undefined,
        limit
      );
      setEntries(data);
    } catch (err) {
      setError('Failed to load leaderboard');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Trophy className="w-6 h-6 text-yellow-500" />;
      case 1:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 2:
        return <Award className="w-6 h-6 text-amber-700" />;
      default:
        return <span className="w-6 h-6 flex items-center justify-center font-bold text-gray-600">{index + 1}</span>;
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <Card>
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-100 rounded"></div>
          ))}
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <p className="text-error text-center">{error}</p>
      </Card>
    );
  }

  return (
    <Card>
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Trophy className="w-7 h-7 text-primary-600" />
        Leaderboard
      </h2>

      {entries.length === 0 ? (
        <p className="text-gray-500 text-center py-8">
          No scores yet. Be the first to play!
        </p>
      ) : (
        <div className="space-y-2">
          {entries.map((entry, index) => (
            <div
              key={entry.id}
              className={clsx(
                'flex items-center justify-between p-4 rounded-lg transition-colors',
                index < 3 ? 'bg-gradient-to-r from-gray-50 to-white' : 'bg-gray-50 hover:bg-gray-100'
              )}
            >
              <div className="flex items-center gap-4 flex-1">
                <div className="flex-shrink-0">
                  {getRankIcon(index)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">
                    {entry.name}
                  </p>
                  <p className="text-sm text-gray-500">
                    {entry.category} • {entry.difficulty}
                  </p>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-bold text-lg text-primary-600">
                  {entry.score}/{entry.totalQuestions}
                </p>
                <p className="text-xs text-gray-500">
                  {formatDate(entry.completedAt)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

function clsx(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
