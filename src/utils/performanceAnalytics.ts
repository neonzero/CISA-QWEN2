// Enhanced Performance Analytics with Weighted Scoring System

export interface DomainStats {
  correct: number;
  total: number;
  percentage: number;
  weightedScore: number;
  difficultyWeights: number[];
  timeSpent: number;
  recentPerformance: number[];
}

export interface SessionData {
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

export interface QuestionPerformance {
  correctCount: number;
  totalCount: number;
  averageTime: number;
  lastAttempted: string;
  difficultyHistory: number[];
}

export interface WeightedScore {
  overallScore: number;
  domainScores: Record<string, number>;
  trendScore: number;
  consistencyScore: number;
  readinessScore: number;
}

// CISA Domain Official Weights
export const CISA_DOMAIN_WEIGHTS = {
  "INFORMATION SYSTEM AUDITING PROCESS": 0.18,
  "GOVERNANCE AND MANAGEMENT OF IT": 0.18,
  "INFORMATION SYSTEMS ACQUISITION, DEVELOPMENT AND IMPLEMENTATION": 0.12,
  "INFORMATION SYSTEMS OPERATIONS AND BUSINESS RESILIENCE": 0.26,
  "PROTECTION OF INFORMATION ASSETS": 0.26,
};

export const DOMAIN_MAP = {
  "INFORMATION SYSTEM AUDITING PROCESS": "DOMAIN 1",
  "GOVERNANCE AND MANAGEMENT OF IT": "DOMAIN 2", 
  "INFORMATION SYSTEMS ACQUISITION, DEVELOPMENT AND IMPLEMENTATION": "DOMAIN 3",
  "INFORMATION SYSTEMS OPERATIONS AND BUSINESS RESILIENCE": "DOMAIN 4",
  "PROTECTION OF INFORMATION ASSETS": "DOMAIN 5",
  "GENERAL": "GENERAL"
};

// Difficulty-based weights for questions
const DIFFICULTY_WEIGHTS = {
  1: 0.8,   // Very Easy
  2: 1.0,   // Easy
  3: 1.2,   // Medium
  4: 1.4,   // Hard
  5: 1.6    // Very Hard
};

/**
 * Calculate weighted domain performance score
 * Incorporates: base accuracy, question difficulty, time spent, and recency
 */
export function calculateWeightedDomainScore(
  domain: string,
  correctAnswers: number,
  totalQuestions: number,
  difficultyScores: number[] = [],
  timeSpent: number = 0,
  recentPerformance: number[] = []
): number {
  if (totalQuestions === 0) return 0;

  // Base accuracy score
  const baseScore = (correctAnswers / totalQuestions) * 100;

  // Difficulty weighting
  let difficultyWeight = 1.0;
  if (difficultyScores.length > 0) {
    const avgDifficulty = difficultyScores.reduce((sum, d) => sum + d, 0) / difficultyScores.length;
    difficultyWeight = DIFFICULTY_WEIGHTS[avgDifficulty as keyof typeof DIFFICULTY_WEIGHTS] || 1.0;
  }

  // Time efficiency score (penalize very slow responses)
  let timeScore = 100;
  if (timeSpent > 0 && totalQuestions > 0) {
    const avgTimePerQuestion = timeSpent / totalQuestions;
    // Optimal time is ~90 seconds per question, penalize significantly slower
    if (avgTimePerQuestion > 180) timeScore = Math.max(50, 100 - ((avgTimePerQuestion - 180) / 180) * 50);
    else if (avgTimePerQuestion < 30) timeScore = Math.max(70, 100 - ((30 - avgTimePerQuestion) / 30) * 30);
  }

  // Recent performance trend
  let trendScore = 100;
  if (recentPerformance.length >= 3) {
    const recent = recentPerformance.slice(-5); // Last 5 attempts
    const older = recentPerformance.slice(-10, -5); // Previous 5 attempts
    if (older.length > 0) {
      const recentAvg = recent.reduce((sum, p) => sum + p, 0) / recent.length;
      const olderAvg = older.reduce((sum, p) => sum + p, 0) / older.length;
      trendScore = recentAvg >= olderAvg ? 110 : Math.max(70, 100 - ((olderAvg - recentAvg) / olderAvg) * 30);
    }
  }

  // Combine all factors
  const weightedScore = (baseScore * 0.6 + timeScore * 0.2 + trendScore * 0.2) * difficultyWeight;
  
  return Math.min(100, Math.max(0, weightedScore));
}

/**
 * Calculate overall weighted score across all domains
 */
export function calculateOverallWeightedScore(
  domainScores: Record<string, DomainStats>
): WeightedScore {
  const domainWeights = CISA_DOMAIN_WEIGHTS;
  let weightedSum = 0;
  let totalWeight = 0;
  
  const adjustedDomainScores: Record<string, number> = {};

  for (const [domain, stats] of Object.entries(domainScores)) {
    const domainWeight = domainWeights[domain as keyof typeof domainWeights] || 0.1;
    const weightedScore = calculateWeightedDomainScore(
      domain,
      stats.correct,
      stats.total,
      stats.difficultyWeights,
      stats.timeSpent,
      stats.recentPerformance
    );
    
    adjustedDomainScores[domain] = weightedScore;
    weightedSum += weightedScore * domainWeight;
    totalWeight += domainWeight;
  }

  const overallScore = totalWeight > 0 ? weightedSum / totalWeight : 0;


/**
 * Convert session data to enhanced domain statistics
 */
function enhanceSessionData(
  sessions: SessionData[],
  questionPerformance: Record<string, QuestionPerformance>,
  allQuestions: any[]
): Record<string, DomainStats> {
  const domainStats: Record<string, DomainStats> = {};

  // Initialize domain stats
  sessions.forEach(session => {
    Object.entries(session.domainBreakdown).forEach(([domain, stats]) => {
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

  // Calculate percentages and collect additional data
  Object.entries(domainStats).forEach(([domain, stats]) => {
    stats.percentage = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
    
    // Collect difficulty weights and recent performance
    const domainQuestions = allQuestions.filter(q => q.domain === domain);
    const recentSessions = sessions.slice(0, 10); // Last 10 sessions
    
    recentSessions.forEach(session => {
      const sessionDomainStats = session.domainBreakdown[domain];
      if (sessionDomainStats && sessionDomainStats.total > 0) {
        const sessionPercentage = (sessionDomainStats.correct / sessionDomainStats.total) * 100;
        stats.recentPerformance.push(sessionPercentage);
      }
    });

    // Calculate difficulty weights
    domainQuestions.forEach(question => {
      if (questionPerformance[question.id]) {
        const perf = questionPerformance[question.id];
        if (perf.totalCount > 0) {
          stats.difficultyWeights.push(question.difficulty || 3);
        }
      }
    });
  });

  return domainStats;
}

/**
 * Calculate performance progress for a specific time period
 */
function calculateTimeBasedProgress(
  sessions: SessionData[],
  days: number = 30
): {
  dailyProgress: Array<{ date: string; score: number; questions: number }>;
  weeklyAverage: number;
  improvement: number;
} {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  
  const filteredSessions = sessions.filter(session => 
    new Date(session.date) >= cutoffDate
  );

  const dailyProgress: Array<{ date: string; score: number; questions: number }> = [];
  const dailyMap = new Map<string, { totalScore: number; totalQuestions: number; count: number }>();

  // Group sessions by date
  filteredSessions.forEach(session => {
    const date = session.date.split('T')[0];
    if (!dailyMap.has(date)) {
      dailyMap.set(date, { totalScore: 0, totalQuestions: 0, count: 0 });
    }
    
    const dayData = dailyMap.get(date)!;
    dayData.totalScore += session.percentage;
    dayData.totalQuestions += session.totalQuestions;
    dayData.count += 1;
  });

  // Calculate daily averages
  dailyMap.forEach((data, date) => {
    dailyProgress.push({
      date,
      score: data.count > 0 ? Math.round(data.totalScore / data.count) : 0,
      questions: data.totalQuestions
    });
  });

  // Sort by date
  dailyProgress.sort((a, b) => a.date.localeCompare(b.date));

  // Calculate weekly average
  const weeklyAverage = dailyProgress.length > 0 
    ? Math.round(dailyProgress.reduce((sum, d) => sum + d.score, 0) / dailyProgress.length)
    : 0;

  // Calculate improvement (first week vs last week)
  let improvement = 0;
  if (dailyProgress.length >= 14) { // At least 2 weeks of data
    const firstWeek = dailyProgress.slice(0, 7);
    const lastWeek = dailyProgress.slice(-7);
    
    const firstAvg = firstWeek.reduce((sum, d) => sum + d.score, 0) / firstWeek.length;
    const lastAvg = lastWeek.reduce((sum, d) => sum + d.score, 0) / lastWeek.length;
    
    improvement = Math.round(((lastAvg - firstAvg) / firstAvg) * 100);
  }

  return {
    dailyProgress,
    weeklyAverage,
    improvement
  };
}

/**
 * Get performance recommendations based on current metrics
 */
function getPerformanceRecommendations(
  weightedScore: WeightedScore,
  domainScores: Record<string, DomainStats>,
  recentActivity: number = 7
): Array<{
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  action: string;
  estimatedImpact: string;
}> {
  const recommendations = [];

  // Domain-specific recommendations
  Object.entries(weightedScore.domainScores).forEach(([domain, score]) => {
    if (score < 70) {
      const domainWeight = CISA_DOMAIN_WEIGHTS[domain as keyof typeof CISA_DOMAIN_WEIGHTS] || 0.1;
      recommendations.push({
        priority: (domainWeight > 0.2 ? 'high' : 'medium') as 'high' | 'medium' | 'low',
        title: `Improve ${DOMAIN_MAP[domain as keyof typeof DOMAIN_MAP] || domain} Performance`,
        description: `Current score: ${score}%. This domain represents ${Math.round(domainWeight * 100)}% of the exam.`,
        action: `Focus 60% of practice time on ${domain} questions`,
        estimatedImpact: `Could improve overall score by ${Math.round((85 - score) * domainWeight * 0.6)} points`
      } as any);
    }
  });

  // Trend-based recommendations
  if (weightedScore.trendScore < 60) {
    recommendations.push({
      priority: 'high' as 'high' | 'medium' | 'low',
      title: 'Address Declining Performance Trend',
      description: 'Recent performance shows a downward trend.',
      action: 'Increase practice frequency and review weak areas',
      estimatedImpact: 'Could reverse trend and improve consistency'
    } as any);
  }

  // Consistency recommendations
  if (weightedScore.consistencyScore < 60) {
    recommendations.push({
      priority: 'medium' as 'high' | 'medium' | 'low',
      title: 'Improve Performance Consistency',
      description: 'Performance varies significantly between domains.',
      action: 'Balance practice across all domains, focusing on weak areas',
      estimatedImpact: 'Could improve overall consistency by 15-20 points'
    } as any);
  }

  // Time management recommendations
  const lowTimeDomains = Object.entries(domainScores).filter(([_, stats]) => 
    stats.timeSpent > 0 && (stats.timeSpent / stats.total) > 120 // More than 2 minutes per question
  );

  if (lowTimeDomains.length > 0) {
    recommendations.push({
      priority: 'medium' as 'high' | 'medium' | 'low',
      title: 'Improve Time Management',
      description: 'Some domains show longer than optimal response times.',
      action: 'Practice time-bound questions and review concepts more efficiently',
      estimatedImpact: 'Could improve exam performance by 10-15 points'
    } as any);
  }

  // Sort by priority
  return recommendations.sort((a, b) => {
    const priorityOrder: Record<string, number> = { high: 3, medium: 2, low: 1 };
    return priorityOrder[b.priority] - priorityOrder[a.priority];
  });
}
  // Calculate trend and consistency metrics
  const allScores = Object.values(adjustedDomainScores);
  const trendScore = calculateTrendScore(domainScores);
  const consistencyScore = calculateConsistencyScore(allScores);
  const readinessScore = calculateReadinessScore(overallScore, trendScore, consistencyScore);

  return {
    overallScore: Math.round(overallScore),
    domainScores: adjustedDomainScores,
    trendScore: Math.round(trendScore),
    consistencyScore: Math.round(consistencyScore),
    readinessScore: Math.round(readinessScore)
  };
}

/**
 * Calculate performance trend over time
 */
function calculateTrendScore(domainScores: Record<string, DomainStats>): number {
  const allRecentScores: number[] = [];
  
  Object.values(domainScores).forEach(stats => {
    if (stats.recentPerformance.length >= 3) {
      const recent = stats.recentPerformance.slice(-3);
      allRecentScores.push(...recent);
    }
  });

  if (allRecentScores.length < 6) return 75; // Default if insufficient data

  const recent = allRecentScores.slice(-3);
  const older = allRecentScores.slice(-6, -3);
  
  const recentAvg = recent.reduce((sum, s) => sum + s, 0) / recent.length;
  const olderAvg = older.reduce((sum, s) => sum + s, 0) / older.length;
  
  if (olderAvg === 0) return recentAvg;
  
  const improvement = ((recentAvg - olderAvg) / olderAvg) * 100;
  return Math.min(100, Math.max(0, 75 + improvement));
}

/**
 * Calculate consistency score (lower variance = higher consistency)
 */
function calculateConsistencyScore(scores: number[]): number {
  if (scores.length < 2) return 75;
  
  const mean = scores.reduce((sum, s) => sum + s, 0) / scores.length;
  const variance = scores.reduce((sum, s) => sum + Math.pow(s - mean, 2), 0) / scores.length;
  const standardDeviation = Math.sqrt(variance);
  
  // Convert to consistency score (0-100)
  // Lower standard deviation = higher consistency
  return Math.max(0, Math.min(100, 100 - (standardDeviation / mean) * 100));
}

/**
 * Calculate overall readiness score combining all factors
 */
function calculateReadinessScore(
  overallScore: number, 
  trendScore: number, 
  consistencyScore: number
): number {
  // Weighted combination: 50% overall, 30% trend, 20% consistency
  return (overallScore * 0.5 + trendScore * 0.3 + consistencyScore * 0.2);
}

/**
 * Generate performance insights and recommendations
 */
export function generatePerformanceInsights(
  weightedScore: WeightedScore,
  domainScores: Record<string, DomainStats>
): Array<{
  type: 'strength' | 'improvement' | 'warning';
  title: string;
  description: string;
  domain?: string;
}> {
  const insights: Array<{
    type: 'strength' | 'improvement' | 'warning';
    title: string;
    description: string;
    domain?: string;
  }> = [];

  // Identify strengths and weaknesses
  Object.entries(weightedScore.domainScores).forEach(([domain, score]) => {
    if (score >= 85) {
      insights.push({
        type: 'strength',
        title: `${DOMAIN_MAP[domain as keyof typeof DOMAIN_MAP] || domain} Strong Performance`,
        description: `Excellent performance in this domain (${score}%). Maintain this level through regular practice.`,
        domain
      });
    } else if (score < 70) {
      insights.push({
        type: 'improvement',
        title: `${DOMAIN_MAP[domain as keyof typeof DOMAIN_MAP] || domain} Needs Attention`,
        description: `Performance below 70% in this domain. Focus on targeted practice to improve.`,
        domain
      });
    }
  });

  // Trend insights
  if (weightedScore.trendScore < 60) {
    insights.push({
      type: 'warning',
      title: 'Declining Performance Trend',
      description: 'Recent performance shows a declining trend. Consider reviewing study methods and increasing practice frequency.'
    });
  } else if (weightedScore.trendScore > 85) {
    insights.push({
      type: 'strength',
      title: 'Strong Improvement Trend',
      description: 'Performance is consistently improving. Keep up the excellent work!'
    });
  }

  // Consistency insights
  if (weightedScore.consistencyScore < 60) {
    insights.push({
      type: 'improvement',
      title: 'Inconsistent Performance',
      description: 'Performance varies significantly between domains. Focus on strengthening weaker areas.'
    });
  }

  // Overall readiness
  if (weightedScore.readinessScore >= 80) {
    insights.push({
      type: 'strength',
      title: 'Exam Ready',
      description: 'Your performance metrics indicate strong exam readiness. Continue practice to maintain this level.'
    });
  } else if (weightedScore.readinessScore < 60) {
    insights.push({
      type: 'warning',
      title: 'Additional Preparation Needed',
      description: 'Consider increasing study intensity and focusing on weak domains before attempting the exam.'
    });
  }

  return insights;
}