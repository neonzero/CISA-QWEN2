import React, { useMemo } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Clock, 
  Target, 
  Award,
  AlertCircle,
  CheckCircle,
  Info,
  Zap
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  LineChart,
  Line
} from 'recharts';
import type { WeightedScore } from '../utils/performanceAnalytics';
import { 
  calculateOverallWeightedScore,
  generatePerformanceInsights,
  calculateTimeBasedProgress,
  getPerformanceRecommendations,
  DOMAIN_MAP
} from '../utils/performanceAnalytics';

interface PerformanceDashboardProps {
  sessionHistory: any[];
  questionPerformance: Record<string, any>;
  allQuestions: any[];
  isDarkMode: boolean;
}

interface Insight {
  type: 'strength' | 'improvement' | 'warning';
  title: string;
  description: string;
  domain?: string;
}

interface Recommendation {
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  action: string;
  estimatedImpact: string;
}

const PerformanceDashboard: React.FC<PerformanceDashboardProps> = ({
  sessionHistory,
  questionPerformance,
  allQuestions,
  isDarkMode
}) => {
  const enhancedAnalytics = useMemo(() => {
    if (sessionHistory.length === 0) return null;

    // Create domain stats from session history
    const domainStats: Record<string, any> = {};
    
    sessionHistory.forEach(session => {
      Object.entries(session.domainBreakdown).forEach(([domain, stats]: [string, any]) => {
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
        domainStats[domain].correct += stats.correct;
        domainStats[domain].total += stats.total;
        domainStats[domain].timeSpent += session.timeSpent;
      });
    });

    // Calculate percentages and collect recent performance
    Object.entries(domainStats).forEach(([domain, stats]: [string, any]) => {
      stats.percentage = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
      
      const recentSessions = sessionHistory.slice(0, 10);
      recentSessions.forEach(session => {
        const sessionDomainStats = session.domainBreakdown[domain];
        if (sessionDomainStats && sessionDomainStats.total > 0) {
          const sessionPercentage = (sessionDomainStats.correct / sessionDomainStats.total) * 100;
          stats.recentPerformance.push(sessionPercentage);
        }
      });

      // Collect difficulty weights
      const domainQuestions = allQuestions.filter(q => q.domain === domain);
      domainQuestions.forEach(question => {
        if (questionPerformance[question.id]) {
          const perf = questionPerformance[question.id];
          if (perf.totalCount > 0) {
            stats.difficultyWeights.push(question.difficulty || 3);
          }
        }
      });
    });

    // Calculate weighted score
    const weightedScore = calculateOverallWeightedScore(domainStats);
    
    // Generate insights and recommendations
    const insights = generatePerformanceInsights(weightedScore, domainStats);
    const recommendations = getPerformanceRecommendations(weightedScore, domainStats);
    
    // Calculate time-based progress
    const timeProgress = calculateTimeBasedProgress(sessionHistory, 30);

    return {
      domainStats,
      weightedScore,
      insights,
      recommendations,
      timeProgress
    };
  }, [sessionHistory, questionPerformance, allQuestions]);

  if (!enhancedAnalytics) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-slate-800 dark:to-gray-900 p-4">
        <div className="w-full max-w-screen-2xl mx-auto">
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/20 p-8 text-center">
            <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-300 mb-2">No Performance Data</h2>
            <p className="text-gray-500 dark:text-gray-400">
              Complete some practice sessions to see your performance analytics
            </p>
          </div>
        </div>
      </div>
    );
  }

  const { weightedScore, insights, recommendations, timeProgress } = enhancedAnalytics;

  // Prepare chart data
  const domainChartData = Object.entries(weightedScore.domainScores).map(([domain, score]) => ({
    name: DOMAIN_MAP[domain as keyof typeof DOMAIN_MAP] || domain,
    score: Math.round(score),
    original: enhancedAnalytics.domainStats[domain]?.percentage || 0
  }));

  const progressChartData = timeProgress.dailyProgress.map((day: any) => ({
    date: new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    score: day.score,
    questions: day.questions
  }));

  const getInsightIcon = (type: Insight['type']) => {
    switch (type) {
      case 'strength':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'improvement':
        return <Info className="w-5 h-5 text-blue-500" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-orange-500" />;
    }
  };

  const getInsightBgColor = (type: Insight['type']) => {
    switch (type) {
      case 'strength':
        return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
      case 'improvement':
        return 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800';
      case 'warning':
        return 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800';
    }
  };

  const getPriorityColor = (priority: Recommendation['priority']) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300';
      case 'medium':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300';
      case 'low':
        return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-slate-800 dark:to-gray-900 p-4">
      <div className="w-full max-w-screen-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/20 p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Enhanced Performance Analytics
              </h1>
              <p className="text-gray-600 dark:text-gray-300 mt-2">
                AI-powered insights into your CISA exam preparation
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {weightedScore.overallScore}%
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Overall Score</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {weightedScore.readinessScore}%
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Exam Ready</div>
              </div>
            </div>
          </div>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {weightedScore.overallScore}%
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Overall Performance</div>
              </div>
            </div>
          </div>

          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {weightedScore.trendScore}%
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Trend Score</div>
              </div>
            </div>
          </div>

          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <Zap className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {weightedScore.consistencyScore}%
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Consistency</div>
              </div>
            </div>
          </div>

          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                <Award className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {weightedScore.readinessScore}%
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Readiness</div>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Domain Performance Chart */}
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Domain Performance (Weighted)
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={domainChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                  <XAxis 
                    dataKey="name" 
                    tick={{ fontSize: 12, fill: isDarkMode ? '#D1D5DB' : '#6B7280' }}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis tick={{ fontSize: 12, fill: isDarkMode ? '#D1D5DB' : '#6B7280' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: isDarkMode ? '#1F2937' : '#FFFFFF',
                      border: `1px solid ${isDarkMode ? '#374151' : '#E5E7EB'}`,
                      borderRadius: '8px',
                      color: isDarkMode ? '#F9FAFB' : '#111827'
                    }}
                  />
                  <Bar dataKey="score" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Progress Over Time Chart */}
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              30-Day Progress Trend
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={progressChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12, fill: isDarkMode ? '#D1D5DB' : '#6B7280' }}
                  />
                  <YAxis tick={{ fontSize: 12, fill: isDarkMode ? '#D1D5DB' : '#6B7280' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: isDarkMode ? '#1F2937' : '#FFFFFF',
                      border: `1px solid ${isDarkMode ? '#374151' : '#E5E7EB'}`,
                      borderRadius: '8px',
                      color: isDarkMode ? '#F9FAFB' : '#111827'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#10B981" 
                    strokeWidth={3}
                    dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Insights and Recommendations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Performance Insights */}
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Performance Insights
            </h3>
            <div className="space-y-3">
              {insights.map((insight, index) => (
                <div 
                  key={index}
                  className={`p-4 rounded-lg border ${getInsightBgColor(insight.type)}`}
                >
                  <div className="flex items-start gap-3">
                    {getInsightIcon(insight.type)}
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-gray-100">
                        {insight.title}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                        {insight.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Personalized Recommendations
            </h3>
            <div className="space-y-4">
              {recommendations.map((rec: any, index: number) => (
                <div 
                  key={index}
                  className="p-4 rounded-lg bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h4 className="font-medium text-gray-900 dark:text-gray-100">
                      {rec.title}
                    </h4>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(rec.priority)}`}>
                      {rec.priority}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                    {rec.description}
                  </p>
                  <p className="text-sm text-blue-600 dark:text-blue-400 font-medium mb-1">
                    Action: {rec.action}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {rec.estimatedImpact}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceDashboard;