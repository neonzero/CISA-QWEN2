import React from 'react';
import { 
  Award, 
  TrendingUp, 
  Clock, 
  Target, 
  BookOpen, 
  Share2, 
  RotateCw,
  Home,
  BarChart3,
  Download,
  Star
} from 'lucide-react';

interface SessionData {
  id: number | string;
  date: string;
  mode: string;
  totalQuestions: number;
  correctAnswers: number;
  percentage: number;
  timeSpent: number;
  domainBreakdown: Record<string, { correct: number; total: number }>;
  questionIds: (string | number)[];
  selectedAnswers: Record<string, number>;
}

interface ResultsDisplayProps {
  results: SessionData;
  onRestart: () => void;
  onViewAnalytics: () => void;
  onHome: () => void;
  isDarkMode: boolean;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({
  results,
  onRestart,
  onViewAnalytics,
  onHome,
  isDarkMode
}) => {
  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 85) return 'text-green-600 dark:text-green-400';
    if (percentage >= 70) return 'text-blue-600 dark:text-blue-400';
    if (percentage >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getScoreMessage = (percentage: number) => {
    if (percentage >= 90) return 'Outstanding! You\'re exam ready!';
    if (percentage >= 85) return 'Excellent work! Almost there!';
    if (percentage >= 80) return 'Great job! Keep practicing!';
    if (percentage >= 70) return 'Good progress! Continue studying!';
    if (percentage >= 60) return 'Not bad, but more practice needed!';
    return 'Keep studying! You\'ll get there!';
  };

  const getPerformanceLevel = (percentage: number) => {
    if (percentage >= 90) return { level: 'Expert', stars: 5 };
    if (percentage >= 85) return { level: 'Advanced', stars: 4 };
    if (percentage >= 80) return { level: 'Proficient', stars: 3 };
    if (percentage >= 70) return { level: 'Competent', stars: 2 };
    if (percentage >= 60) return { level: 'Developing', stars: 1 };
    return { level: 'Beginner', stars: 0 };
  };

  const performance = getPerformanceLevel(results.percentage);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-slate-800 dark:to-gray-900 p-4">
      <div className="w-full max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/20 p-6 text-center">
          <div className="mb-4">
            <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 mb-4`}>
              <Award className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Session Complete!
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              {getScoreMessage(results.percentage)}
            </p>
          </div>
          
          <div className="flex justify-center gap-8">
            <div className="text-center">
              <div className={`text-4xl font-bold ${getScoreColor(results.percentage)}`}>
                {results.percentage}%
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Score</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-gray-900 dark:text-gray-100">
                {results.correctAnswers}/{results.totalQuestions}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Correct</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-gray-900 dark:text-gray-100">
                {formatTime(results.timeSpent)}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Time</div>
            </div>
          </div>
        </div>

        {/* Performance Level */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-6">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
              Performance Level
            </h3>
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {performance.level}
              </span>
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${
                      i < performance.stars
                        ? 'text-yellow-400 fill-current'
                        : 'text-gray-300 dark:text-gray-600'
                    }`}
                  />
                ))}
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {results.correctAnswers} out of {results.totalQuestions} questions correct
            </p>
          </div>
        </div>

        {/* Domain Breakdown */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Domain Performance
          </h3>
          <div className="space-y-4">
            {Object.entries(results.domainBreakdown).map(([domain, stats]) => {
              const percentage = Math.round((stats.correct / stats.total) * 100);
              return (
                <div key={domain} className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {domain.length > 30 ? `${domain.substring(0, 30)}...` : domain}
                      </span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {stats.correct}/{stats.total}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${
                          percentage >= 80
                            ? 'bg-green-500'
                            : percentage >= 60
                            ? 'bg-yellow-500'
                            : 'bg-red-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                  <div className="ml-4 text-right">
                    <span className={`text-sm font-medium ${getScoreColor(percentage)}`}>
                      {percentage}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-4 text-center">
            <Target className="w-6 h-6 text-blue-500 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {Math.round((results.correctAnswers / results.totalQuestions) * 100)}%
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Accuracy</div>
          </div>
          
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-4 text-center">
            <Clock className="w-6 h-6 text-green-500 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {Math.round(results.timeSpent / results.totalQuestions)}s
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Avg/Question</div>
          </div>
          
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-4 text-center">
            <BookOpen className="w-6 h-6 text-purple-500 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {Object.keys(results.domainBreakdown).length}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Domains</div>
          </div>
          
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-4 text-center">
            <TrendingUp className="w-6 h-6 text-orange-500 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {new Date(results.date).toLocaleDateString()}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Date</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={onRestart}
            className="flex items-center justify-center gap-2 p-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl transition-colors"
          >
            <RotateCw className="w-5 h-5" />
            Try Again
          </button>
          
          <button
            onClick={onViewAnalytics}
            className="flex items-center justify-center gap-2 p-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-xl transition-colors"
          >
            <BarChart3 className="w-5 h-5" />
            Analytics
          </button>
          
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: 'CISA Practice Results',
                  text: `I scored ${results.percentage}% on my CISA practice session!`,
                  url: window.location.href
                });
              }
            }}
            className="flex items-center justify-center gap-2 p-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-xl transition-colors"
          >
            <Share2 className="w-5 h-5" />
            Share
          </button>
          
          <button
            onClick={onHome}
            className="flex items-center justify-center gap-2 p-4 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white rounded-xl transition-colors"
          >
            <Home className="w-5 h-5" />
            Home
          </button>
        </div>

        {/* Motivational Message */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6 text-center">
          <h4 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2">
            Keep Up the Great Work!
          </h4>
          <p className="text-blue-700 dark:text-blue-300">
            {results.percentage >= 80 
              ? "You're performing excellently! Continue your focused practice to maintain this level."
              : "Every practice session brings you closer to your goal. Keep studying and you'll see improvement!"
            }
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResultsDisplay;