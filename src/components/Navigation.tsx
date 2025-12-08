import React, { useState } from 'react';
import { 
  Home, 
  BookOpen, 
  BarChart3, 
  Settings, 
  Play, 
  Target, 
  Award,
  Menu,
  X,
  Sun,
  Moon,
  User,
  LogOut,
  Bookmark,
  TrendingUp
} from 'lucide-react';

interface NavigationProps {
  currentMode: string;
  onModeChange: (mode: string) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  user: any;
  onLogout: () => void;
  onNavigate?: (path: string) => void;
}

const Navigation: React.FC<NavigationProps> = ({
  currentMode,
  onModeChange,
  isDarkMode,
  onToggleDarkMode,
  user,
  onLogout,
  onNavigate
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navigationItems = [
    { id: 'analytics', label: 'Dashboard', icon: BarChart3, description: 'View your performance analytics' },
    { id: 'practice', label: 'Practice', icon: Play, description: 'Start a practice session' },
    { id: 'exam', label: 'Exam', icon: Target, description: 'Take a full exam simulation' },
    { id: 'assessment', label: 'Assessment', icon: Award, description: 'Evaluate your current level' },
    { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark, description: 'Review bookmarked questions' },
    { id: 'incorrect', label: 'Review', icon: BookOpen, description: 'Practice incorrect answers' },
  ];

  const handleModeChange = (mode: string) => {
    onModeChange(mode);
    setIsMenuOpen(false);
  };

  const currentItem = navigationItems.find(item => item.id === currentMode);

  return (
    <>
      {/* Mobile Menu Button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="p-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-full shadow-lg border border-white/20 dark:border-gray-700/20 text-gray-900 dark:text-gray-100"
        >
          {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <div className={`
        fixed inset-y-0 left-0 z-40 w-80 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl 
        border-r border-white/20 dark:border-gray-700/20 transform transition-transform duration-300 ease-in-out
        ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:inset-0
      `}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-white/20 dark:border-gray-700/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                    CISA Practice
                  </h1>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Exam Preparation
                  </p>
                </div>
              </div>
              
              {/* Theme Toggle */}
              <button
                onClick={onToggleDarkMode}
                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {isDarkMode ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-gray-600" />}
              </button>
            </div>
          </div>

          {/* Current Mode Indicator */}
          {currentItem && (
            <div className="px-6 py-4 bg-blue-50 dark:bg-blue-900/20 border-b border-blue-200 dark:border-blue-800">
              <div className="flex items-center gap-3">
                <currentItem.icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <div>
                  <h3 className="font-medium text-blue-900 dark:text-blue-100">
                    {currentItem.label}
                  </h3>
                  <p className="text-xs text-blue-700 dark:text-blue-300">
                    {currentItem.description}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Items */}
          <nav className="flex-1 p-4 space-y-2">
            {navigationItems.map(item => {
              const Icon = item.icon;
              const isActive = currentMode === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => handleModeChange(item.id)}
                  className={`
                    w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all duration-200
                    ${isActive
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }
                  `}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium">{item.label}</div>
                    <div className={`text-xs ${isActive ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'}`}>
                      {item.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>

          {/* User Section */}
          <div className="p-4 border-t border-white/20 dark:border-gray-700/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-900 dark:text-gray-100 truncate">
                  {user?.email || 'User'}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  CISA Candidate
                </div>
              </div>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => onModeChange('settings')}
                className="flex-1 flex items-center justify-center gap-2 p-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors text-sm"
              >
                <Settings className="w-4 h-4" />
                Settings
              </button>
              
              <button
                onClick={onLogout}
                className="flex items-center justify-center p-2 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 rounded-lg transition-colors"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-30"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      {/* Quick Stats Bar (Mobile) */}
      <div className="lg:hidden fixed top-20 right-4 z-30">
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-green-500" />
            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
              Analytics Ready
            </span>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navigation;