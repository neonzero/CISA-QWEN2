import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  Sun, 
  Moon, 
  Bell, 
  Volume2, 
  VolumeX,
  Target,
  Clock,
  BookOpen,
  Palette,
  Globe,
  Save,
  RotateCcw,
  User,
  Award,
  TrendingUp
} from 'lucide-react';

interface SettingsProps {
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onSave: (settings: any) => void;
  initialSettings?: any;
  isDarkModeSupported?: boolean;
}

const Settings: React.FC<SettingsProps> = ({
  isDarkMode,
  onToggleDarkMode,
  onSave,
  initialSettings = {},
  isDarkModeSupported = true
}) => {
  const [settings, setSettings] = useState({
    // Theme Settings
    darkMode: isDarkMode,
    
    // Practice Settings
    showHints: initialSettings.showHints ?? true,
    showExplanations: initialSettings.showExplanations ?? true,
    timeLimit: initialSettings.timeLimit ?? 240, // minutes
    questionCount: initialSettings.questionCount ?? 20,
    
    // Notification Settings
    notifications: initialSettings.notifications ?? true,
    practiceReminders: initialSettings.practiceReminders ?? true,
    achievementAlerts: initialSettings.achievementAlerts ?? true,
    
    // Audio Settings
    soundEffects: initialSettings.soundEffects ?? true,
    correctSound: initialSettings.correctSound ?? true,
    incorrectSound: initialSettings.incorrectSound ?? true,
    
    // Display Settings
    fontSize: initialSettings.fontSize ?? 'medium', // small, medium, large
    compactMode: initialSettings.compactMode ?? false,
    showProgressBar: initialSettings.showProgressBar ?? true,
    
    // Study Preferences
    studyIntensity: initialSettings.studyIntensity ?? 'medium', // low, medium, high
    adaptiveLearning: initialSettings.adaptiveLearning ?? true,
    focusMode: initialSettings.focusMode ?? false,
    
    // Accessibility
    highContrast: initialSettings.highContrast ?? false,
    reduceMotion: initialSettings.reduceMotion ?? false,
    
    ...initialSettings
  });

  const [hasChanges, setHasChanges] = useState(false);

  const updateSetting = (key: string, value: any) => {
    setSettings((prev: any) => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleSave = () => {
    onSave(settings);
    setHasChanges(false);
  };

  const handleReset = () => {
    const defaultSettings = {
      darkMode: isDarkMode,
      showHints: true,
      showExplanations: true,
      timeLimit: 240,
      questionCount: 20,
      notifications: true,
      practiceReminders: true,
      achievementAlerts: true,
      soundEffects: true,
      correctSound: true,
      incorrectSound: true,
      fontSize: 'medium',
      compactMode: false,
      showProgressBar: true,
      studyIntensity: 'medium',
      adaptiveLearning: true,
      focusMode: false,
      highContrast: false,
      reduceMotion: false
    };
    setSettings(defaultSettings);
    setHasChanges(true);
  };

  const getSettingIcon = (setting: string) => {
    switch (setting) {
      case 'darkMode':
        return <Sun className="w-5 h-5" />;
      case 'notifications':
        return <Bell className="w-5 h-5" />;
      case 'soundEffects':
        return <Volume2 className="w-5 h-5" />;
      case 'fontSize':
        return <Palette className="w-5 h-5" />;
      case 'adaptiveLearning':
        return <TrendingUp className="w-5 h-5" />;
      default:
        return <SettingsIcon className="w-5 h-5" />;
    }
  };

  const SettingToggle: React.FC<{ 
    label: string; 
    description?: string; 
    checked: boolean; 
    onChange: (checked: boolean) => void;
    icon?: React.ReactNode;
  }> = ({ label, description, checked, onChange, icon }) => (
    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
      <div className="flex items-center gap-3 flex-1">
        {icon && (
          <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
            {icon}
          </div>
        )}
        <div>
          <div className="font-medium text-gray-900 dark:text-gray-100">{label}</div>
          {description && (
            <div className="text-sm text-gray-500 dark:text-gray-400">{description}</div>
          )}
        </div>
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only peer"
        />
        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
      </label>
    </div>
  );

  const SettingSelect: React.FC<{
    label: string;
    description?: string;
    value: string;
    options: Array<{ value: string; label: string; }>;
    onChange: (value: string) => void;
    icon?: React.ReactNode;
  }> = ({ label, description, value, options, onChange, icon }) => (
    <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
      <div className="flex items-center gap-3 mb-3">
        {icon && (
          <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
            {icon}
          </div>
        )}
        <div>
          <div className="font-medium text-gray-900 dark:text-gray-100">{label}</div>
          {description && (
            <div className="text-sm text-gray-500 dark:text-gray-400">{description}</div>
          )}
        </div>
      </div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      >
        {options.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-slate-800 dark:to-gray-900 p-4">
      <div className="w-full max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/20 p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl">
                <SettingsIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
                  Settings
                </h1>
                <p className="text-gray-600 dark:text-gray-300">
                  Customize your CISA practice experience
                </p>
              </div>
            </div>
            
            {hasChanges && (
              <div className="flex gap-2">
                <button
                  onClick={handleReset}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset
                </button>
                <button
                  onClick={handleSave}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg transition-colors"
                >
                  <Save className="w-4 h-4" />
                  Save Changes
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Appearance */}
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
              <Palette className="w-5 h-5" />
              Appearance
            </h3>
            <div className="space-y-4">
              <SettingToggle
                label="Dark Mode"
                description="Switch between light and dark themes"
                checked={settings.darkMode}
                onChange={(checked) => updateSetting('darkMode', checked)}
                icon={settings.darkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              />
              
              <SettingSelect
                label="Font Size"
                description="Adjust text size for better readability"
                value={settings.fontSize}
                options={[
                  { value: 'small', label: 'Small' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'large', label: 'Large' }
                ]}
                onChange={(value) => updateSetting('fontSize', value)}
                icon={<BookOpen className="w-5 h-5" />}
              />
              
              <SettingToggle
                label="Compact Mode"
                description="Use a more compact layout"
                checked={settings.compactMode}
                onChange={(checked) => updateSetting('compactMode', checked)}
              />
              
              <SettingToggle
                label="High Contrast"
                description="Increase contrast for better visibility"
                checked={settings.highContrast}
                onChange={(checked) => updateSetting('highContrast', checked)}
              />
            </div>
          </div>

          {/* Practice Settings */}
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
              <Target className="w-5 h-5" />
              Practice Settings
            </h3>
            <div className="space-y-4">
              <SettingToggle
                label="Show Hints"
                description="Display hints during practice sessions"
                checked={settings.showHints}
                onChange={(checked) => updateSetting('showHints', checked)}
              />
              
              <SettingToggle
                label="Show Explanations"
                description="Show answer explanations immediately"
                checked={settings.showExplanations}
                onChange={(checked) => updateSetting('showExplanations', checked)}
              />
              
              <SettingToggle
                label="Adaptive Learning"
                description="AI adjusts difficulty based on performance"
                checked={settings.adaptiveLearning}
                onChange={(checked) => updateSetting('adaptiveLearning', checked)}
                icon={<TrendingUp className="w-5 h-5" />}
              />
              
              <SettingSelect
                label="Study Intensity"
                description="How intensive should practice sessions be"
                value={settings.studyIntensity}
                options={[
                  { value: 'low', label: 'Low - 15 questions/session' },
                  { value: 'medium', label: 'Medium - 25 questions/session' },
                  { value: 'high', label: 'High - 50 questions/session' }
                ]}
                onChange={(value) => updateSetting('studyIntensity', value)}
              />
            </div>
          </div>

          {/* Notifications */}
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Notifications
            </h3>
            <div className="space-y-4">
              <SettingToggle
                label="Push Notifications"
                description="Receive notifications about your progress"
                checked={settings.notifications}
                onChange={(checked) => updateSetting('notifications', checked)}
              />
              
              <SettingToggle
                label="Practice Reminders"
                description="Get reminded to practice regularly"
                checked={settings.practiceReminders}
                onChange={(checked) => updateSetting('practiceReminders', checked)}
              />
              
              <SettingToggle
                label="Achievement Alerts"
                description="Celebrate your milestones and achievements"
                checked={settings.achievementAlerts}
                onChange={(checked) => updateSetting('achievementAlerts', checked)}
                icon={<Award className="w-5 h-5" />}
              />
            </div>
          </div>

          {/* Audio */}
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
              <Volume2 className="w-5 h-5" />
              Audio
            </h3>
            <div className="space-y-4">
              <SettingToggle
                label="Sound Effects"
                description="Enable audio feedback for interactions"
                checked={settings.soundEffects}
                onChange={(checked) => updateSetting('soundEffects', checked)}
              />
              
              <SettingToggle
                label="Correct Answer Sound"
                description="Play sound when answering correctly"
                checked={settings.correctSound}
                onChange={(checked) => updateSetting('correctSound', checked)}
              />
              
              <SettingToggle
                label="Incorrect Answer Sound"
                description="Play sound when answering incorrectly"
                checked={settings.incorrectSound}
                onChange={(checked) => updateSetting('incorrectSound', checked)}
              />
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Account Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
              <User className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
              <div className="text-sm text-gray-600 dark:text-gray-400">User Type</div>
              <div className="font-medium text-gray-900 dark:text-gray-100">CISA Candidate</div>
            </div>
            
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
              <Award className="w-8 h-8 text-green-600 dark:text-green-400 mx-auto mb-2" />
              <div className="text-sm text-gray-600 dark:text-gray-400">Account Status</div>
              <div className="font-medium text-gray-900 dark:text-gray-100">Active</div>
            </div>
            
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
              <Globe className="w-8 h-8 text-purple-600 dark:text-purple-400 mx-auto mb-2" />
              <div className="text-sm text-gray-600 dark:text-gray-400">Version</div>
              <div className="font-medium text-gray-900 dark:text-gray-100">v2.1.0</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;