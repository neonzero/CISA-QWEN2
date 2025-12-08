import React, { useState } from 'react';
import { 
  Clock, 
  BookOpen, 
  Star, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  Bookmark,
  Lightbulb,
  Target
} from 'lucide-react';

interface Question {
  id: string | number;
  question: string;
  options: string[];
  correctAnswer: number;
  domain: string;
  explanation: string;
  difficulty: number;
}

interface QuestionCardProps {
  question: Question;
  selectedAnswer: number | undefined;
  onAnswerSelect: (questionId: string | number, answerIndex: number) => void;
  onNext: () => void;
  onPrevious: () => void;
  onBookmark: (questionId: string | number) => void;
  isBookmarked: boolean;
  showExplanation: boolean;
  currentQuestion: number;
  totalQuestions: number;
  timeSpent?: number;
  isDarkMode: boolean;
}

const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  selectedAnswer,
  onAnswerSelect,
  onNext,
  onPrevious,
  onBookmark,
  isBookmarked,
  showExplanation,
  currentQuestion,
  totalQuestions,
  timeSpent = 0,
  isDarkMode
}) => {
  const [showHint, setShowHint] = useState(false);

  const getDifficultyColor = (difficulty: number) => {
    switch (difficulty) {
      case 1:
        return 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400';
      case 2:
        return 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400';
      case 3:
        return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 4:
        return 'text-orange-600 bg-orange-100 dark:bg-orange-900/30 dark:text-orange-400';
      case 5:
        return 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400';
      default:
        return 'text-gray-600 bg-gray-100 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const getDifficultyLabel = (difficulty: number) => {
    switch (difficulty) {
      case 1:
        return 'Very Easy';
      case 2:
        return 'Easy';
      case 3:
        return 'Medium';
      case 4:
        return 'Hard';
      case 5:
        return 'Very Hard';
      default:
        return 'Unknown';
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const isAnswered = selectedAnswer !== undefined;
  const isCorrect = isAnswered && selectedAnswer === question.correctAnswer;

  return (
    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/20 overflow-hidden">
      {/* Question Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-sm font-medium bg-white/20 px-3 py-1 rounded-full">
                Question {currentQuestion} of {totalQuestions}
              </span>
              <span className={`text-xs font-medium px-2 py-1 rounded-full ${getDifficultyColor(question.difficulty)}`}>
                {getDifficultyLabel(question.difficulty)}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-semibold leading-tight">
              {question.question}
            </h2>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => onBookmark(question.id)}
              className={`p-2 rounded-full transition-colors ${
                isBookmarked 
                  ? 'bg-yellow-500 text-white' 
                  : 'bg-white/20 hover:bg-white/30 text-white'
              }`}
              title={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
            >
              <Bookmark className="w-5 h-5" />
            </button>
            
            {timeSpent > 0 && (
              <div className="flex items-center gap-1 bg-white/20 px-3 py-2 rounded-full">
                <Clock className="w-4 h-4" />
                <span className="text-sm font-medium">{formatTime(timeSpent)}</span>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-4 mt-4 text-sm">
          <div className="flex items-center gap-1">
            <Target className="w-4 h-4" />
            <span>{question.domain}</span>
          </div>
        </div>
      </div>

      {/* Answer Options */}
      <div className="p-6">
        <div className="space-y-3 mb-6">
          {question.options.map((option, index) => {
            const optionLetter = String.fromCharCode(65 + index);
            let optionClass = 'border-2 border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-500';
            
            if (isAnswered) {
              if (index === question.correctAnswer) {
                optionClass = 'border-2 border-green-500 bg-green-50 dark:bg-green-900/20';
              } else if (index === selectedAnswer && index !== question.correctAnswer) {
                optionClass = 'border-2 border-red-500 bg-red-50 dark:bg-red-900/20';
              } else {
                optionClass = 'border-2 border-gray-200 dark:border-gray-600 opacity-60';
              }
            } else if (selectedAnswer === index) {
              optionClass = 'border-2 border-blue-500 bg-blue-50 dark:bg-blue-900/20';
            }

            return (
              <button
                key={index}
                onClick={() => !isAnswered && onAnswerSelect(question.id, index)}
                disabled={isAnswered}
                className={`w-full text-left p-4 rounded-xl transition-all duration-200 ${optionClass}`}
              >
                <div className="flex items-start gap-3">
                  <span className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    isAnswered && index === question.correctAnswer
                      ? 'bg-green-500 text-white'
                      : isAnswered && index === selectedAnswer && index !== question.correctAnswer
                      ? 'bg-red-500 text-white'
                      : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
                  }`}>
                    {optionLetter}
                  </span>
                  <span className="flex-1 text-gray-900 dark:text-gray-100 leading-relaxed">
                    {option}
                  </span>
                  {isAnswered && index === question.correctAnswer && (
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  )}
                  {isAnswered && index === selectedAnswer && index !== question.correctAnswer && (
                    <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <button
            onClick={onPrevious}
            disabled={currentQuestion === 1}
            className="flex-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-medium py-3 px-4 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <button
            onClick={onNext}
            className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium py-3 px-4 rounded-xl transition-colors"
          >
            {currentQuestion === totalQuestions ? 'Finish' : 'Next'}
          </button>
        </div>

        {/* Hint Toggle */}
        {!showExplanation && (
          <button
            onClick={() => setShowHint(!showHint)}
            className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:underline mb-4"
          >
            <Lightbulb className="w-4 h-4" />
            {showHint ? 'Hide Hint' : 'Show Hint'}
          </button>
        )}

        {/* Hint */}
        {showHint && !showExplanation && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-4">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-yellow-800 dark:text-yellow-200 mb-1">Hint</h4>
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                  Consider the key concepts from the {question.domain} domain. Think about best practices and common scenarios.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Explanation */}
      {showExplanation && (
        <div className="border-t border-gray-200 dark:border-gray-700 p-6 bg-gray-50 dark:bg-gray-700/50">
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-full ${
              isCorrect 
                ? 'bg-green-100 dark:bg-green-900/30' 
                : 'bg-red-100 dark:bg-red-900/30'
            }`}>
              {isCorrect ? (
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
              )}
            </div>
            <div className="flex-1">
              <h4 className={`font-semibold mb-2 ${
                isCorrect 
                  ? 'text-green-800 dark:text-green-200' 
                  : 'text-red-800 dark:text-red-200'
              }`}>
                {isCorrect ? 'Correct!' : 'Incorrect'}
              </h4>
              <div className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                {question.explanation.split(/(?=[A-Z]\.)/).filter(part => part.trim() !== '').map((part, index) => (
                  <p key={index} className="mb-2 last:mb-0">
                    {part.trim()}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionCard;