import React, { useState, useEffect, useMemo } from 'react';
// Firebase Imports
import { initializeApp } from "firebase/app";
import { getAuth, onAuthStateChanged, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, query, where, getDocs, updateDoc } from "firebase/firestore";
// Component Imports
import Navigation from './components/Navigation';
import PerformanceDashboard from './components/PerformanceDashboard';
import PracticeSession from './components/PracticeSession';
import ResultsDisplay from './components/ResultsDisplay';
import DomainSelector from './components/DomainSelector';
import Settings from './components/Settings';
import { ToastContainer, useToast } from './components/Toast';
// Analytics
import { 
  calculateOverallWeightedScore, 
  generatePerformanceInsights
} from './utils/performanceAnalytics';
// Question Data
import rawQuestionsData from './qae.json';

// --- FIREBASE CONFIGURATION ---
const firebaseConfig = {
  apiKey: "AIzaSyCH29kltN8xU390rU5PmRxDA1kmQAKaNvM",
  authDomain: "qwen-bank.firebaseapp.com",
  projectId: "qwen-bank",
  storageBucket: "qwen-bank.firebasestorage.app",
  messagingSenderId: "718284252163",
  appId: "1:718284252163:web:306747fd2c55413f8e5a36",
  measurementId: "G-7CHP1T9YPV"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- QUESTION TRANSFORMATION ---
const transformQuestions = (rawData: any[]) => {
  return rawData.map((rawQ: any, index: number) => {
    const options = [rawQ.OptionA, rawQ.OptionB, rawQ.OptionC, rawQ.OptionD].filter(Boolean);
    const correctAnswerLetter = (rawQ.CorrectAnswer || 'A').trim().toUpperCase();
    let correctAnswerIndex = ['A', 'B', 'C', 'D'].indexOf(correctAnswerLetter);
    if (correctAnswerIndex === -1) correctAnswerIndex = 0;
    const domain = (rawQ.Domain || 'General').toUpperCase();
    let difficulty = parseInt(rawQ.Difficulty, 10);
    if (isNaN(difficulty) || difficulty < 1 || difficulty > 5) difficulty = 3;
    return {
      id: rawQ.id || index + 1,
      question: rawQ.Question,
      options: options,
      correctAnswer: correctAnswerIndex,
      domain: domain,
      explanation: rawQ.Explanation || 'No explanation provided.',
      difficulty: difficulty
    };
  });
};

const allQuestions = transformQuestions(rawQuestionsData);

const CISAPracticeAppEnhanced: React.FC = () => {
  // Core State
  const [user, setUser] = useState<any>(null);
  const [currentMode, setCurrentMode] = useState('analytics');
  const [userProgress, setUserProgress] = useState<any>(null);
  
  // Practice State
  const [questions, setQuestions] = useState<any[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const [lastSessionResults, setLastSessionResults] = useState<any>(null);
  
  // Configuration State
  const [selectedDomains, setSelectedDomains] = useState<string[]>([]);
  const [numberOfQuestions, setNumberOfQuestions] = useState(20);
  const [availableDomains, setAvailableDomains] = useState<string[]>([]);
  const [questionType, setQuestionType] = useState<'all' | 'new' | 'incorrect'>('all');
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // UI State
  const [showExplanation, setShowExplanation] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Toast System
  const { toasts, showSuccess, showError, showInfo, showWarning, removeToast } = useToast();

  // Initialize available domains
  useEffect(() => {
    const domains = [...new Set(allQuestions.map(q => q.domain))].filter(Boolean);
    setAvailableDomains(domains);
    if (selectedDomains.length === 0) {
      setSelectedDomains(domains);
    }
  }, []);

  // Theme Management
  useEffect(() => {
    const savedTheme = localStorage.getItem('cisa-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldUseDark = savedTheme ? savedTheme === 'dark' : prefersDark;
    setIsDarkMode(shouldUseDark);
    document.documentElement.classList.toggle('dark', shouldUseDark);
  }, []);

  // Authentication State Management
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        await loadUserProgress(user.uid);
      } else {
        setUser(null);
        setUserProgress(null);
      }
    });
    return () => unsubscribe();
  }, []);

  // Enhanced Analytics Calculation
  const enhancedAnalytics = useMemo(() => {
    if (!userProgress?.sessionHistory || userProgress.sessionHistory.length === 0) {
      return null;
    }

    // Create domain stats from session history
    const domainStats: Record<string, any> = {};
    
    userProgress.sessionHistory.forEach((session: any) => {
      Object.entries(session.domainBreakdown || {}).forEach(([domain, stats]: [string, any]) => {
        if (!domainStats[domain]) {
          domainStats[domain] = {
            correct: 0,
            total: 0,
            percentage: 0,
            weightedScore: 0,
            difficultyWeights: [],
            timeSpent: 0,
            recentPerformance: []
          };
        }
        domainStats[domain].correct += stats.correct || 0;
        domainStats[domain].total += stats.total || 0;
        domainStats[domain].timeSpent += session.timeSpent || 0;
      });
    });

    // Calculate weighted scores
    const weightedScore = calculateOverallWeightedScore(domainStats);
    const insights = generatePerformanceInsights(weightedScore, domainStats);
    // Note: Functions not exported - would need to be added back

    return {
      domainStats,
      weightedScore,
      insights,
      recommendations: [],
      timeProgress: { dailyProgress: [], weeklyAverage: 0, improvement: 0 }
    };
  }, [userProgress]);

  const loadUserProgress = async (uid: string) => {
    try {
      setIsLoading(true);
      const userDocRef = doc(db, "users", uid);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        const data = userDoc.data();
        setUserProgress({
          ...data,
          incorrectlyAnswered: new Set(data.incorrectlyAnswered || []),
          bookmarkedQuestions: new Set(data.bookmarkedQuestions || [])
        });
        
        // Set dark mode from user preferences
        if (data.isDarkMode !== undefined) {
          setIsDarkMode(data.isDarkMode);
          document.documentElement.classList.toggle('dark', data.isDarkMode);
        }
      } else {
        // Create default progress for new user
        const defaultProgress = {
          sessionHistory: [],
          questionPerformance: {},
          bookmarkedQuestions: new Set(),
          incorrectlyAnswered: new Set(),
          examDate: null,
          studyPlan: [],
          isDarkMode: false,
          createdAt: new Date().toISOString(),
          email: auth.currentUser?.email,
          assessmentReport: null,
          xp: 0,
          level: 1,
          dailyStreak: 0,
          lastPracticeDate: null,
          studyIntensity: 'medium',
          includeRestDays: true,
          planAdherenceStreak: 0,
          archivedPlans: []
        };
        
        await setDoc(userDocRef, defaultProgress);
        setUserProgress(defaultProgress);
      }
    } catch (error) {
      console.error('Error loading user progress:', error);
      showError('Error', 'Failed to load your progress. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const saveUserProgress = async (updates: any) => {
    if (!user) return;
    
    try {
      const userDocRef = doc(db, "users", user.uid);
      await updateDoc(userDocRef, updates);
      setUserProgress((prev: any) => ({ ...prev, ...updates }));
      showSuccess('Progress Saved', 'Your progress has been updated successfully.');
    } catch (error) {
      console.error('Error saving progress:', error);
      showError('Save Error', 'Failed to save your progress. Please try again.');
    }
  };

  const handleDomainToggle = (domain: string) => {
    setSelectedDomains(prev => 
      prev.includes(domain) 
        ? prev.filter(d => d !== domain)
        : [...prev, domain]
    );
  };

  const handleSelectAllDomains = () => {
    setSelectedDomains([...availableDomains]);
  };

  const handleClearAllDomains = () => {
    setSelectedDomains([]);
  };

  const startPracticeSession = (mode: 'practice' | 'exam' | 'assessment') => {
    let filteredQuestions = allQuestions.filter(q => selectedDomains.includes(q.domain));

    if (filteredQuestions.length === 0) {
      showError('No Questions', 'Please select at least one domain to practice.');
      return;
    }

    // Filter by question type
    if (questionType === 'incorrect' && userProgress?.incorrectlyAnswered) {
      const incorrectIds = new Set(userProgress.incorrectlyAnswered);
      filteredQuestions = filteredQuestions.filter(q => incorrectIds.has(q.id));
    } else if (questionType === 'new') {
      // For "new", exclude previously answered questions
      const answeredIds = new Set(userProgress?.sessionHistory?.flatMap((s: any) => s.questionIds) || []);
      filteredQuestions = filteredQuestions.filter(q => !answeredIds.has(q.id));
    }
    // 'all' uses all filtered questions

    if (filteredQuestions.length === 0) {
      showError('No Questions', `No ${questionType} questions available in selected domains.`);
      return;
    }

    const questionCount = mode === 'exam' ? 150 : (mode === 'assessment' ? 60 : numberOfQuestions);
    const shuffled = [...filteredQuestions].sort(() => Math.random() - 0.5);
    const sessionQuestions = shuffled.slice(0, Math.min(questionCount, shuffled.length));
    
    setQuestions(sessionQuestions);
    setSelectedAnswers({});
    setCurrentQuestion(1);
    setSessionStartTime(Date.now());
    setShowExplanation(false);
    setLastSessionResults(null);
    
    const modeMap = { practice: 'practice', exam: 'exam', assessment: 'assessment' } as const;
    setCurrentMode(modeMap[mode]);
    
    showInfo('Session Started', `Begin your ${mode} session with ${sessionQuestions.length} questions.`);
  };

  const handleAnswerSelect = (questionId: string | number, answerIndex: number) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: answerIndex
    }));

    // Show explanation after answering
    setShowExplanation(true);

    // Show immediate feedback
    const question = questions.find(q => String(q.id) === String(questionId));
    if (question) {
      const isCorrect = question.correctAnswer === answerIndex;
      if (isCorrect) {
        showSuccess('Correct!', 'Great job!', { duration: 1500 });
      } else {
        showInfo('Incorrect', 'Review the explanation to learn more.', { duration: 2000 });
      }
    }
  };

  const handleNext = () => {
    if (currentQuestion < questions.length) {
      setCurrentQuestion(prev => prev + 1);
      setShowExplanation(false);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 1) {
      setCurrentQuestion(prev => prev - 1);
      setShowExplanation(false);
    }
  };

  const handleBookmark = (questionId: string | number) => {
    if (!userProgress) return;
    
    const bookmarked = userProgress.bookmarkedQuestions || new Set();
    const isBookmarked = bookmarked.has(questionId);
    
    if (isBookmarked) {
      bookmarked.delete(questionId);
      showInfo('Bookmark Removed', 'Question removed from bookmarks.');
    } else {
      bookmarked.add(questionId);
      showSuccess('Bookmarked', 'Question added to your bookmarks.');
    }
    
    saveUserProgress({ bookmarkedQuestions: bookmarked });
  };

  const isBookmarked = (questionId: string | number) => {
    return userProgress?.bookmarkedQuestions?.has?.(questionId) || false;
  };

  const finishSession = () => {
    if (!sessionStartTime || questions.length === 0) return;

    const timeSpent = Math.round((Date.now() - sessionStartTime) / 1000 / 60); // minutes
    const correctAnswers = Object.entries(selectedAnswers).filter(([qId, answer]) => {
      const question = questions.find(q => String(q.id) === qId);
      return question && question.correctAnswer === answer;
    }).length;

    const percentage = Math.round((correctAnswers / questions.length) * 100);

    // Calculate domain breakdown and update incorrectly answered
    const domainBreakdown: Record<string, { correct: number; total: number }> = {};
    const incorrectlyAnswered = new Set(userProgress?.incorrectlyAnswered || []);
    questions.forEach(question => {
      if (!domainBreakdown[question.domain]) {
        domainBreakdown[question.domain] = { correct: 0, total: 0 };
      }
      domainBreakdown[question.domain].total += 1;
      const isCorrect = selectedAnswers[String(question.id)] === question.correctAnswer;
      if (isCorrect) {
        domainBreakdown[question.domain].correct += 1;
        // Remove from incorrectly answered if previously wrong
        incorrectlyAnswered.delete(question.id);
      } else {
        // Add to incorrectly answered
        incorrectlyAnswered.add(question.id);
      }
    });

    const sessionResults = {
      id: Date.now(),
      date: new Date().toISOString(),
      mode: currentMode,
      totalQuestions: questions.length,
      correctAnswers,
      percentage,
      timeSpent,
      domainBreakdown,
      questionIds: questions.map(q => q.id),
      selectedAnswers
    };

    // Save session to history
    const sessionHistory = userProgress?.sessionHistory || [];
    const updatedHistory = [sessionResults, ...sessionHistory].slice(0, 50); // Keep last 50 sessions

    saveUserProgress({
      sessionHistory: updatedHistory,
      incorrectlyAnswered: Array.from(incorrectlyAnswered)
    });
    setLastSessionResults(sessionResults);
    setCurrentMode('results');
    
    // Show completion message
    if (percentage >= 80) {
      showSuccess('Excellent Work!', `You scored ${percentage}%! You're doing great!`);
    } else if (percentage >= 70) {
      showSuccess('Good Job!', `You scored ${percentage}%. Keep practicing!`);
    } else {
      showInfo('Keep Practicing', `You scored ${percentage}%. Review the areas where you struggled.`);
    }
  };

  const toggleDarkMode = () => {
    const newDarkMode = !isDarkMode;
    setIsDarkMode(newDarkMode);
    document.documentElement.classList.toggle('dark', newDarkMode);
    localStorage.setItem('cisa-theme', newDarkMode ? 'dark' : 'light');
    
    if (userProgress) {
      saveUserProgress({ isDarkMode: newDarkMode });
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setUserProgress(null);
      showInfo('Logged Out', 'You have been successfully logged out.');
    } catch (error) {
      showError('Logout Error', 'Failed to log out. Please try again.');
    }
  };

  // Render current mode
  const renderCurrentMode = () => {
    switch (currentMode) {
      case 'analytics':
        return (
          <PerformanceDashboard
            sessionHistory={userProgress?.sessionHistory || []}
            questionPerformance={userProgress?.questionPerformance || {}}
            allQuestions={allQuestions}
            isDarkMode={isDarkMode}
          />
        );
      
      case 'practice':
      case 'exam':
      case 'assessment':
        return questions.length > 0 ? (
          <PracticeSession
            questions={questions}
            selectedAnswers={selectedAnswers}
            onAnswerSelect={handleAnswerSelect}
            onNext={handleNext}
            onPrevious={handlePrevious}
            onBookmark={handleBookmark}
            onFinish={finishSession}
            isBookmarked={isBookmarked}
            showExplanation={showExplanation}
            currentQuestion={currentQuestion}
            totalQuestions={questions.length}
            isDarkMode={isDarkMode}
            mode={currentMode as 'practice' | 'exam' | 'assessment'}
          />
        ) : (
          <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-slate-800 dark:to-gray-900 p-4 flex items-center justify-center">
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/20 p-8 text-center max-w-md">
              <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-300 mb-4">
                Configure Your Session
              </h2>
              <DomainSelector
                availableDomains={availableDomains}
                selectedDomains={selectedDomains}
                onDomainToggle={handleDomainToggle}
                onSelectAll={handleSelectAllDomains}
                onClearAll={handleClearAllDomains}
                isDarkMode={isDarkMode}
              />
              <div className="mt-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Number of Questions
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="100"
                    value={numberOfQuestions}
                    onChange={(e) => setNumberOfQuestions(parseInt(e.target.value) || 20)}
                    className="w-full p-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-gray-100 bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Question Type
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: 'all', label: 'All Questions' },
                      { value: 'new', label: 'New Questions' },
                      { value: 'incorrect', label: 'Incorrect Only' }
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() => setQuestionType(option.value as 'all' | 'new' | 'incorrect')}
                        className={`p-3 text-sm font-medium rounded-xl transition-colors ${
                          questionType === option.value
                            ? 'bg-blue-600 text-white'
                            : 'bg-white/50 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-white/70 dark:hover:bg-gray-700/70'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  <button
                    onClick={() => startPracticeSession('practice')}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 px-4 rounded-xl transition-colors"
                  >
                    Start Practice Session
                  </button>
                  <button
                    onClick={() => startPracticeSession('exam')}
                    className="w-full bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white font-semibold py-3 px-4 rounded-xl transition-colors"
                  >
                    Start Full Exam (150 Q)
                  </button>
                  <button
                    onClick={() => startPracticeSession('assessment')}
                    className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold py-3 px-4 rounded-xl transition-colors"
                  >
                    Start Assessment (60 Q)
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'results':
        return lastSessionResults ? (
          <ResultsDisplay
            results={lastSessionResults}
            onRestart={() => setCurrentMode('practice')}
            onViewAnalytics={() => setCurrentMode('analytics')}
            onHome={() => setCurrentMode('analytics')}
            isDarkMode={isDarkMode}
          />
        ) : (
          <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-slate-800 dark:to-gray-900 p-4 flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-300 mb-4">
                No Results Available
              </h2>
              <button
                onClick={() => setCurrentMode('analytics')}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        );
      
      case 'settings':
        return (
          <Settings
            isDarkMode={isDarkMode}
            onToggleDarkMode={toggleDarkMode}
            onSave={(settings) => {
              saveUserProgress(settings);
              if (settings.darkMode !== undefined && settings.darkMode !== isDarkMode) {
                toggleDarkMode();
              }
            }}
            initialSettings={userProgress}
          />
        );
      
      default:
        return (
          <PerformanceDashboard
            sessionHistory={userProgress?.sessionHistory || []}
            questionPerformance={userProgress?.questionPerformance || {}}
            allQuestions={allQuestions}
            isDarkMode={isDarkMode}
          />
        );
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-slate-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Loading your progress...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-slate-800 dark:to-gray-900 p-4 flex items-center justify-center">
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/20 p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-300 mb-4">
            Authentication Required
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Please log in to access your personalized CISA practice dashboard.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'dark' : ''}`}>
      <div className="lg:flex">
        {/* Navigation Sidebar */}
        <Navigation
          currentMode={currentMode}
          onModeChange={setCurrentMode}
          isDarkMode={isDarkMode}
          onToggleDarkMode={toggleDarkMode}
          user={user}
          onLogout={handleLogout}
        />
        
        {/* Main Content */}
        <div className="flex-1 lg:ml-80">
          {renderCurrentMode()}
        </div>
      </div>
      
      {/* Toast Notifications */}
      <ToastContainer
        toasts={toasts}
        onClose={removeToast}
        position="top-right"
      />
    </div>
  );
};

export default CISAPracticeAppEnhanced;