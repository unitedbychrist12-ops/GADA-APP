import { apiClient } from './apiClient';
import { Achievement, Milestone } from '../../types';

export interface ProgressStats {
  currentStreak: number;
  longestStreak: number;
  totalDays: number;
  nextMilestone: {
    type: string;
    daysRemaining: number;
    totalDays: number;
  } | null;
  achievements: Achievement[];
  milestones: Milestone[];
  weeklyTrend: {
    averageMood: number;
    averageCraving: number;
    checkInConsistency: number;
  };
}

export interface WeeklyReport {
  weekStartDate: string;
  weekEndDate: string;
  checkInsCompleted: number;
  averageMood: number;
  averageCraving: number;
  moodTrend: 'improving' | 'stable' | 'declining';
  cravingTrend: 'improving' | 'stable' | 'worsening';
  achievements: Achievement[];
  milestones: Milestone[];
  insights: string[];
  recommendations: string[];
}

export interface AnalyticsDashboard {
  timeRange: string;
  totalCheckIns: number;
  checkInConsistency: number;
  averageMood: number;
  averageCraving: number;
  moodDistribution: { [key: number]: number };
  cravingDistribution: { [key: number]: number };
  bestDay: { date: string; mood: number; craving: number };
  challengingDay: { date: string; mood: number; craving: number };
  streakAnalysis: {
    currentStreak: number;
    longestStreak: number;
    averageStreak: number;
  };
  progressSummary: {
    totalDays: number;
    milestonesAchieved: number;
    achievementsEarned: number;
  };
  insights: string[];
}

export interface ProgressTrend {
  date: string;
  mood: number;
  craving: number;
  checkInCompleted: boolean;
}

export interface CheckInRequest {
  moodLevel: number;
  cravingLevel: number;
  gratitudeEntry: string;
  dailyGoal: string;
  triggerAwareness?: string;
}

export interface CheckInResponse {
  id: string;
  userId: string;
  checkInDate: string;
  moodLevel: number;
  cravingLevel: number;
  gratitudeEntry: string;
  dailyGoal: string;
  triggerAwareness?: string;
  completedAt: string;
  streakUpdated: boolean;
  newAchievements: Achievement[];
  crisisTriggered: boolean;
}

class ProgressAPI {
  async getProgressStats(userId: string): Promise<ProgressStats> {
    try {
      const response = await apiClient.get(`/progress/stats/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get progress stats:', error);
      throw error;
    }
  }

  async submitDailyCheckIn(checkInData: CheckInRequest): Promise<CheckInResponse> {
    try {
      const response = await apiClient.post('/progress/check-in', checkInData);
      return response.data;
    } catch (error) {
      console.error('Failed to submit daily check-in:', error);
      throw error;
    }
  }

  async getCheckInHistory(userId: string, limit: number = 30): Promise<CheckInResponse[]> {
    try {
      const response = await apiClient.get(`/progress/check-ins/${userId}?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get check-in history:', error);
      throw error;
    }
  }

  async getMilestones(userId: string): Promise<Milestone[]> {
    try {
      const response = await apiClient.get(`/progress/milestones/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get milestones:', error);
      throw error;
    }
  }

  async getAchievements(userId: string): Promise<Achievement[]> {
    try {
      const response = await apiClient.get(`/progress/achievements/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get achievements:', error);
      throw error;
    }
  }

  async calculateSobrietyDays(sobrietyDate: string): Promise<number> {
    try {
      const response = await apiClient.post('/progress/calculate-days', {
        sobrietyDate,
      });
      return response.data.days;
    } catch (error) {
      console.error('Failed to calculate sobriety days:', error);
      throw error;
    }
  }

  async getNextMilestone(userId: string): Promise<{
    type: string;
    daysRemaining: number;
    totalDays: number;
  } | null> {
    try {
      const response = await apiClient.get(`/progress/next-milestone/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get next milestone:', error);
      throw error;
    }
  }

  async markMilestoneCelebrated(milestoneId: string): Promise<void> {
    try {
      await apiClient.patch(`/progress/milestones/${milestoneId}/celebrate`);
    } catch (error) {
      console.error('Failed to mark milestone as celebrated:', error);
      throw error;
    }
  }

  async exportProgressData(userId: string, format: 'pdf' | 'csv'): Promise<Blob> {
    try {
      const response = await apiClient.get(`/progress/export/${userId}?format=${format}`, {
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      console.error('Failed to export progress data:', error);
      throw error;
    }
  }

  async getWeeklyReport(userId: string): Promise<WeeklyReport> {
    try {
      const response = await apiClient.get(`/progress/weekly-report/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get weekly report:', error);
      throw error;
    }
  }

  async getAnalyticsDashboard(userId: string, timeRange: 'week' | 'month' | 'quarter' | 'year' = 'month'): Promise<AnalyticsDashboard> {
    try {
      const response = await apiClient.get(`/progress/analytics/${userId}?range=${timeRange}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get analytics dashboard:', error);
      throw error;
    }
  }

  async getProgressTrends(userId: string, days: number = 30): Promise<ProgressTrend[]> {
    try {
      const response = await apiClient.get(`/progress/trends/${userId}?days=${days}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get progress trends:', error);
      throw error;
    }
  }

  // Utility methods for offline support
  async syncOfflineCheckIns(checkIns: CheckInRequest[]): Promise<CheckInResponse[]> {
    try {
      const response = await apiClient.post('/progress/sync-check-ins', {
        checkIns,
      });
      return response.data;
    } catch (error) {
      console.error('Failed to sync offline check-ins:', error);
      throw error;
    }
  }

  // Crisis detection helper
  async checkForCrisis(checkInData: CheckInRequest): Promise<{
    crisisDetected: boolean;
    severity: 'low' | 'medium' | 'high' | 'critical';
    recommendedActions: string[];
  }> {
    try {
      const response = await apiClient.post('/progress/crisis-check', checkInData);
      return response.data;
    } catch (error) {
      console.error('Failed to check for crisis:', error);
      throw error;
    }
  }
}

export const progressAPI = new ProgressAPI();