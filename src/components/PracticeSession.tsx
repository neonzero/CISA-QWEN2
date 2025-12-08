import React, { useState, useEffect } from 'react';
import { Play, Clock, SkipForward, RotateCcw, BookOpen } from 'lucide-react';
import QuestionCard from './QuestionCard';
import { useToast } from './Toast';

interface Question {
  id: string | number;
  question: string;
  options: string[];
  correctAnswer: number;
  domain: string;
  explanation: string;
  difficulty: number;
}

interface PracticeSessionProps {
  questions: Question[];
  selectedAnswers: Record<string, number>;
  onAnswerSelect: (questionId: string | number, answerIndex: number) => void;
  onNext: () => void;
  onPrevious: () => void;
  onBookmark: (questionId: string | number) => void;
  onFinish: () => void;
  isBookmarked: (questionId: string | number) => boolean;
  showExplanation: boolean;
  currentQuestion: number;
  totalQuestions: number;
  timeRemaining?: number;
  isDarkMode: boolean;
  mode: 'practice' | 'exam' | 'assessment';
}

const PracticeSession: React.FC<PracticeSessionProps> = ({
  questions,
  selectedAnswers,
  onAnswerSelect,
  onNext,
  onPrevious,
  onBookmark,
  onFinish,
  isBookmarked,
  showExplanation,
  currentQuestion,
  totalQuestions,
  timeRemaining,
  isDarkMode,
  mode
}) => {
  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());
  const [questionTimes, setQuestionTimes] = useState<Record<string, number>>({});
  const { showSuccess, showInfo } = useToast();

  const currentQ = questions[currentQuestion - 1];
  const selectedAnswer = currentQ ? selectedAnswers[currentQ.id] : undefined;

  useEffect(() => {
    setQuestionStartTime(Date.now());
  }, [currentQuestion]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const handleAnswerSelect = (questionId: string | number, answerIndex: number) => {
    const timeSpent = Math.round((Date.now() - questionStartTime) / 1000);
    setQuestionTimes(prev => ({ ...prev, [questionId]: timeSpent }));
    
    onAnswerSelect(questionId, answerIndex);
    
    // Show feedback toast
    const currentQ = questions.find(q => q.id === questionId);
    if (currentQ) {
      const isCorrect = currentQ.correctAnswer === answerIndex;
      if (isCorrect) {
        showSuccess('Correct Answer!', 'Great job! Keep up the good work.', { duration: 2000 });
      } else {
        showInfo('Incorrect Answer', 'Review the explanation to learn more.', { duration: 3000 });
      }
    }
  };

  const handleNext = () => {
    if (currentQuestion < totalQuestions) {
      onNext();
    } else {
      onFinish();
    }
  };

  const getModeColor = () => {
    switch (mode) {
      case 'exam':
        return 'from-red-600 to-pink-600';
      case 'assessment':
        return 'from-purple-600 to-indigo-600';
      case 'practice':
      default:
        return 'from-blue-600 to-indigo-600';
    }
  };

  const getModeLabel = () => {
    switch (mode) {
      case 'exam':
        return 'Exam Mode';
      case 'assessment':
        return 'Assessment Mode';
      case 'practice':
      default:
        return 'Practice Mode';
    }
  };

  const getProgressPercentage = () => {
    return Math.round((currentQuestion / totalQuestions) * 100);
  };

  if (!currentQ) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-slate-800 dark:to-gray-900 p-4 flex items-center justify-center">
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/20 p-8 text-center">
          <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-300 mb-2">No Questions Available</h2>
          <p className="text-gray-500 dark:text-gray-400">
            There are no questions available for the selected criteria.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-slate-800 dark:to-gray-900 p-4">
      <div className="w-full max-w-4xl mx-auto space-y-4">
        {/* Header */}
        <div className={`bg-gradient-to-r ${getModeColor()} p-4 sm:p-6 rounded-2xl text-white shadow-lg`}>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold mb-1">{getModeLabel()}</h1>
              <p className="text-white/80">
                Question {currentQuestion} of {totalQuestions}
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              {timeRemaining !== undefined && (
                <div className="flex items-center gap-2 bg-white/20 px-3 py-2 rounded-full">
                  <Clock className="w-4 h-4" />
                  <span className="font-mono text-sm">{formatTime(timeRemaining)}</span>
                </div>
              )}
              
              <div className="text-right">
                <div className="text-2xl font-bold">{getProgressPercentage()}%</div>
                <div className="text-sm text-white/80">Complete</div>
              </div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-4">
            <div className="bg-white/20 rounded-full h-2">
              <div 
                className="bg-white rounded-full h-2 transition-all duration-300"
                style={{ width: `${getProgressPercentage()}%` }}
              />
            </div>
          </div>
        </div>

        {/* Question Card */}
        <QuestionCard
          question={currentQ}
          selectedAnswer={selectedAnswer}
          onAnswerSelect={handleAnswerSelect}
          onNext={handleNext}
          onPrevious={onPrevious}
          onBookmark={onBookmark}
          isBookmarked={isBookmarked(currentQ.id)}
          showExplanation={showExplanation}
          currentQuestion={currentQuestion}
          totalQuestions={totalQuestions}
          timeSpent={questionTimes[currentQ.id]}
          isDarkMode={isDarkMode}
        />

        {/* Session Controls */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-4">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Play className="w-4 h-4" />
              <span>
                Domain: {currentQ.domain} • 
                Difficulty: {currentQ.difficulty}/5 • 
                Time: {questionTimes[currentQ.id] ? `${questionTimes[currentQ.id]}s` : '—'}
              </span>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => window.location.reload()}
                className="flex items-center gap-2 px-3 py-2 text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Restart
              </button>
              
              {currentQuestion === totalQuestions && (
                <button
                  onClick={onFinish}
                  className="flex items-center gap-2 px-4 py-2 text-sm bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-lg transition-colors"
                >
                  <SkipForward className="w-4 h-4" />
                  Finish Session
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Question Navigation Dots */}
        <div className="flex justify-center">
          <div className="flex gap-2 p-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20">
            {questions.map((_, index) => {
              const isAnswered = selectedAnswers[questions[index].id] !== undefined;
              const isCurrent = index + 1 === currentQuestion;
              
              return (
                <button
                  key={index}
                  onClick={() => {
                    // This would need to be connected to a navigation function
                    // For now, just show which questions are answered
                  }}
                  className={`w-3 h-3 rounded-full transition-all ${
                    isCurrent
                      ? 'bg-blue-500 scale-125'
                      : isAnswered
                      ? 'bg-green-500'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                  title={`Question ${index + 1}${isAnswered ? ' (Answered)' : ''}`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PracticeSession;