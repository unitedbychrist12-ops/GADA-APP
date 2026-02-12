import { Milestone, Achievement, User } from '../types';
import { progressAPI } from './api/progressAPI';
import PushNotification from 'react-native-push-notification';

export interface MilestoneCheckResult {
  newMilestones: Milestone[];
  newAchievements: Achievement[];
  shouldCelebrate: boolean;
}

class MilestoneService {
  private milestoneThresholds = [
    { type: 'days_7', days: 7, title: 'First Week Strong!' },
    { type: 'days_30', days: 30, title: 'One Month Milestone!' },
    { type: 'days_90', days: 90, title: 'Three Months Clean!' },
    { type: 'days_180', days: 180, title: 'Six Months Sober!' },
    { type: 'days_365', days: 365, title: 'One Year Champion!' },
  ];

  async checkForNewMilestones(user: User): Promise<MilestoneCheckResult> {
    if (!user.sobrietyDate) {
      return {
        newMilestones: [],
        newAchievements: [],
        shouldCelebrate: false,
      };
    }

    try {
      // Calculate current days sober
      const currentDays = await progressAPI.calculateSobrietyDays(user.sobrietyDate);
      
      // Get existing milestones
      const existingMilestones = await progressAPI.getMilestones(user.id);
      const existingMilestoneTypes = new Set(existingMilestones.map(m => m.type));

      // Check for new milestones
      const newMilestones: Milestone[] = [];
      const newAchievements: Achievement[] = [];

      for (const threshold of this.milestoneThresholds) {
        if (currentDays >= threshold.days && !existingMilestoneTypes.has(threshold.type)) {
          // Create new milestone
          const milestone: Milestone = {
            id: `milestone_${threshold.type}_${Date.now()}`,
            userId: user.id,
            type: threshold.type as any,
            achievedDate: new Date().toISOString(),
            daysAtAchievement: currentDays,
            celebrated: false,
          };

          newMilestones.push(milestone);

          // Create corresponding achievement
          const achievement: Achievement = {
            id: `achievement_${threshold.type}_${Date.now()}`,
            userId: user.id,
            achievementType: `milestone_${threshold.type}`,
            title: threshold.title,
            description: `Reached ${threshold.days} days of sobriety`,
            earnedDate: new Date().toISOString(),
            badgeIcon: this.getMilestoneIcon(threshold.type),
          };

          newAchievements.push(achievement);
        }
      }

      // Check for yearly milestones (multiple years)
      if (currentDays >= 365) {
        const years = Math.floor(currentDays / 365);
        const yearlyMilestoneType = `years_${years}`;
        
        if (!existingMilestoneTypes.has(yearlyMilestoneType)) {
          const milestone: Milestone = {
            id: `milestone_years_${years}_${Date.now()}`,
            userId: user.id,
            type: 'years_multiple',
            achievedDate: new Date().toISOString(),
            daysAtAchievement: currentDays,
            celebrated: false,
          };

          newMilestones.push(milestone);

          const achievement: Achievement = {
            id: `achievement_years_${years}_${Date.now()}`,
            userId: user.id,
            achievementType: `milestone_years_${years}`,
            title: `${years} Year${years > 1 ? 's' : ''} Sober!`,
            description: `Celebrated ${years} year${years > 1 ? 's' : ''} of continuous sobriety`,
            earnedDate: new Date().toISOString(),
            badgeIcon: '💎',
          };

          newAchievements.push(achievement);
        }
      }

      // Send notifications for new milestones
      if (newMilestones.length > 0) {
        await this.sendMilestoneNotifications(newMilestones, user);
      }

      return {
        newMilestones,
        newAchievements,
        shouldCelebrate: newMilestones.length > 0,
      };
    } catch (error) {
      console.error('Error checking for new milestones:', error);
      return {
        newMilestones: [],
        newAchievements: [],
        shouldCelebrate: false,
      };
    }
  }

  private getMilestoneIcon(type: string): string {
    switch (type) {
      case 'days_7': return '🌱';
      case 'days_30': return '🌿';
      case 'days_90': return '🌳';
      case 'days_180': return '🏆';
      case 'days_365': return '👑';
      default: return '💎';
    }
  }

  private async sendMilestoneNotifications(milestones: Milestone[], user: User): Promise<void> {
    for (const milestone of milestones) {
      const title = this.getMilestoneTitle(milestone.type);
      const message = `Congratulations! You've reached ${milestone.daysAtAchievement} days of sobriety. Your journey is inspiring!`;

      // Send push notification
      PushNotification.localNotification({
        title,
        message,
        playSound: true,
        soundName: 'default',
        actions: ['Celebrate', 'Share'],
        category: 'milestone',
        userInfo: {
          type: 'milestone',
          milestoneId: milestone.id,
          userId: user.id,
        },
      });

      // TODO: Send notifications to sponsors/mentors
      // TODO: Post to community feed (if user allows)
      // TODO: Send email notification (if enabled)
    }
  }

  private getMilestoneTitle(type: string): string {
    switch (type) {
      case 'days_7': return 'First Week Strong! 🌱';
      case 'days_30': return 'One Month Milestone! 🌿';
      case 'days_90': return 'Three Months Clean! 🌳';
      case 'days_180': return 'Six Months Sober! 🏆';
      case 'days_365': return 'One Year Champion! 👑';
      case 'years_multiple': return 'Multi-Year Warrior! 💎';
      default: return 'Milestone Achieved! ⭐';
    }
  }

  async markMilestoneCelebrated(milestoneId: string): Promise<void> {
    try {
      await progressAPI.markMilestoneCelebrated(milestoneId);
    } catch (error) {
      console.error('Error marking milestone as celebrated:', error);
      throw error;
    }
  }

  async getUpcomingMilestone(user: User): Promise<{
    type: string;
    daysRemaining: number;
    totalDays: number;
    title: string;
  } | null> {
    if (!user.sobrietyDate) return null;

    try {
      const currentDays = await progressAPI.calculateSobrietyDays(user.sobrietyDate);
      
      // Find next milestone
      for (const threshold of this.milestoneThresholds) {
        if (currentDays < threshold.days) {
          return {
            type: threshold.type,
            daysRemaining: threshold.days - currentDays,
            totalDays: threshold.days,
            title: threshold.title,
          };
        }
      }

      // If past all standard milestones, calculate next year
      const nextYear = Math.ceil(currentDays / 365) * 365;
      return {
        type: 'years_multiple',
        daysRemaining: nextYear - currentDays,
        totalDays: nextYear,
        title: `${Math.ceil(currentDays / 365)} Year${Math.ceil(currentDays / 365) > 1 ? 's' : ''} Sober!`,
      };
    } catch (error) {
      console.error('Error getting upcoming milestone:', error);
      return null;
    }
  }

  async scheduleMilestoneReminders(user: User): Promise<void> {
    const upcomingMilestone = await this.getUpcomingMilestone(user);
    
    if (!upcomingMilestone) return;

    const { daysRemaining, title } = upcomingMilestone;

    // Schedule reminders for upcoming milestones
    const reminderDays = [7, 3, 1]; // Days before milestone
    
    for (const reminderDay of reminderDays) {
      if (daysRemaining > reminderDay) {
        const reminderDate = new Date();
        reminderDate.setDate(reminderDate.getDate() + (daysRemaining - reminderDay));

        PushNotification.localNotificationSchedule({
          title: `Milestone Approaching! 🎯`,
          message: `Only ${reminderDay} day${reminderDay > 1 ? 's' : ''} until your ${title} milestone!`,
          date: reminderDate,
          playSound: true,
          soundName: 'default',
          userInfo: {
            type: 'milestone_reminder',
            daysRemaining: reminderDay,
            milestoneTitle: title,
          },
        });
      }
    }
  }

  async getMilestoneHistory(userId: string): Promise<Milestone[]> {
    try {
      const milestones = await progressAPI.getMilestones(userId);
      return milestones.sort((a, b) => 
        new Date(b.achievedDate).getTime() - new Date(a.achievedDate).getTime()
      );
    } catch (error) {
      console.error('Error getting milestone history:', error);
      return [];
    }
  }

  async getMilestoneStats(userId: string): Promise<{
    totalMilestones: number;
    lastMilestone?: Milestone;
    nextMilestone?: {
      type: string;
      daysRemaining: number;
      title: string;
    };
  }> {
    try {
      const milestones = await this.getMilestoneHistory(userId);
      const user = { id: userId, sobrietyDate: '' } as User; // This would come from user service
      const nextMilestone = await this.getUpcomingMilestone(user);

      return {
        totalMilestones: milestones.length,
        lastMilestone: milestones[0],
        nextMilestone: nextMilestone || undefined,
      };
    } catch (error) {
      console.error('Error getting milestone stats:', error);
      return {
        totalMilestones: 0,
      };
    }
  }

  // Achievement-specific methods
  async checkForStreakAchievements(currentStreak: number, userId: string): Promise<Achievement[]> {
    const achievements: Achievement[] = [];
    const streakMilestones = [
      { days: 7, title: 'Week Warrior', description: 'Maintained a 7-day check-in streak!' },
      { days: 30, title: 'Monthly Master', description: 'Maintained a 30-day check-in streak!' },
      { days: 90, title: 'Quarterly Champion', description: 'Maintained a 90-day check-in streak!' },
    ];

    for (const milestone of streakMilestones) {
      if (currentStreak === milestone.days) {
        achievements.push({
          id: `streak_${milestone.days}_${Date.now()}`,
          userId,
          achievementType: `streak_${milestone.days}`,
          title: milestone.title,
          description: milestone.description,
          earnedDate: new Date().toISOString(),
          badgeIcon: '🔥',
        });
      }
    }

    return achievements;
  }

  async checkForCommunityAchievements(userId: string, actionType: string): Promise<Achievement[]> {
    const achievements: Achievement[] = [];

    switch (actionType) {
      case 'first_help':
        achievements.push({
          id: `helper_${Date.now()}`,
          userId,
          achievementType: 'helper_badge',
          title: 'Helper Badge',
          description: 'Helped another community member for the first time!',
          earnedDate: new Date().toISOString(),
          badgeIcon: '🤝',
        });
        break;
      
      case 'first_mentor':
        achievements.push({
          id: `mentor_${Date.now()}`,
          userId,
          achievementType: 'mentor_medal',
          title: 'Mentor Medal',
          description: 'Became a mentor to someone in recovery!',
          earnedDate: new Date().toISOString(),
          badgeIcon: '🏅',
        });
        break;
    }

    return achievements;
  }
}

export const milestoneService = new MilestoneService();