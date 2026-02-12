import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Achievement, Milestone } from '../../types';

interface ProgressVisualizationProps {
  achievements: Achievement[];
  milestones: Milestone[];
  currentStreak: number;
  longestStreak: number;
  onAchievementPress?: (achievement: Achievement) => void;
}

const ProgressVisualization: React.FC<ProgressVisualizationProps> = ({
  achievements,
  milestones,
  currentStreak,
  longestStreak,
  onAchievementPress,
}) => {
  const getMilestoneIcon = (type: string): string => {
    switch (type) {
      case 'days_7': return '🌱';
      case 'days_30': return '🌿';
      case 'days_90': return '🌳';
      case 'days_180': return '🏆';
      case 'days_365': return '👑';
      case 'years_multiple': return '💎';
      default: return '⭐';
    }
  };

  const getMilestoneTitle = (type: string): string => {
    switch (type) {
      case 'days_7': return 'First Week';
      case 'days_30': return 'One Month';
      case 'days_90': return 'Three Months';
      case 'days_180': return 'Six Months';
      case 'days_365': return 'One Year';
      case 'years_multiple': return 'Multiple Years';
      default: return 'Milestone';
    }
  };

  const getAchievementIcon = (type: string): string => {
    switch (type) {
      case 'first_check_in': return '✅';
      case 'week_streak': return '🔥';
      case 'month_streak': return '💪';
      case 'helper_badge': return '🤝';
      case 'mentor_medal': return '🏅';
      case 'community_contributor': return '🌟';
      default: return '🎖️';
    }
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const sortedMilestones = [...milestones].sort(
    (a, b) => new Date(b.achievedDate).getTime() - new Date(a.achievedDate).getTime()
  );

  const sortedAchievements = [...achievements].sort(
    (a, b) => new Date(b.earnedDate).getTime() - new Date(a.earnedDate).getTime()
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Streak Statistics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔥 Streak Statistics</Text>
        <View style={styles.streakContainer}>
          <View style={styles.streakItem}>
            <Text style={styles.streakNumber}>{currentStreak}</Text>
            <Text style={styles.streakLabel}>Current Streak</Text>
          </View>
          <View style={styles.streakDivider} />
          <View style={styles.streakItem}>
            <Text style={styles.streakNumber}>{longestStreak}</Text>
            <Text style={styles.streakLabel}>Longest Streak</Text>
          </View>
        </View>
      </View>

      {/* Milestones */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🏆 Milestones Achieved</Text>
        {sortedMilestones.length > 0 ? (
          <View style={styles.milestonesGrid}>
            {sortedMilestones.map((milestone) => (
              <View key={milestone.id} style={styles.milestoneCard}>
                <Text style={styles.milestoneIcon}>
                  {getMilestoneIcon(milestone.type)}
                </Text>
                <Text style={styles.milestoneTitle}>
                  {getMilestoneTitle(milestone.type)}
                </Text>
                <Text style={styles.milestoneDate}>
                  {formatDate(new Date(milestone.achievedDate))}
                </Text>
                <Text style={styles.milestoneDays}>
                  {milestone.daysAtAchievement} days
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              Your first milestone is coming soon! 🌟
            </Text>
          </View>
        )}
      </View>

      {/* Achievements */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🎖️ Achievements Unlocked</Text>
        {sortedAchievements.length > 0 ? (
          <View style={styles.achievementsContainer}>
            {sortedAchievements.map((achievement) => (
              <TouchableOpacity
                key={achievement.id}
                style={styles.achievementCard}
                onPress={() => onAchievementPress?.(achievement)}
              >
                <Text style={styles.achievementIcon}>
                  {getAchievementIcon(achievement.achievementType)}
                </Text>
                <View style={styles.achievementContent}>
                  <Text style={styles.achievementTitle}>
                    {achievement.title}
                  </Text>
                  <Text style={styles.achievementDescription}>
                    {achievement.description}
                  </Text>
                  <Text style={styles.achievementDate}>
                    Earned {formatDate(new Date(achievement.earnedDate))}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              Complete your first check-in to earn achievements! 🎯
            </Text>
          </View>
        )}
      </View>

      {/* Progress Timeline */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📈 Progress Timeline</Text>
        <View style={styles.timeline}>
          {[...sortedMilestones, ...sortedAchievements]
            .sort((a, b) => {
              const dateA = 'achievedDate' in a ? new Date(a.achievedDate) : new Date(a.earnedDate);
              const dateB = 'achievedDate' in b ? new Date(b.achievedDate) : new Date(b.earnedDate);
              return dateB.getTime() - dateA.getTime();
            })
            .slice(0, 10) // Show last 10 events
            .map((item, index) => {
              const isMilestone = 'achievedDate' in item;
              const date = isMilestone ? new Date(item.achievedDate) : new Date(item.earnedDate);
              const title = isMilestone ? getMilestoneTitle(item.type) : item.title;
              const icon = isMilestone ? getMilestoneIcon(item.type) : getAchievementIcon(item.achievementType);
              
              return (
                <View key={`${isMilestone ? 'milestone' : 'achievement'}-${item.id}`} style={styles.timelineItem}>
                  <View style={styles.timelineIcon}>
                    <Text style={styles.timelineIconText}>{icon}</Text>
                  </View>
                  <View style={styles.timelineContent}>
                    <Text style={styles.timelineTitle}>{title}</Text>
                    <Text style={styles.timelineDate}>{formatDate(date)}</Text>
                  </View>
                  {index < 9 && <View style={styles.timelineLine} />}
                </View>
              );
            })}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 16,
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  streakItem: {
    alignItems: 'center',
    flex: 1,
  },
  streakNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  streakLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  streakDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 16,
  },
  milestonesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  milestoneCard: {
    width: '48%',
    backgroundColor: '#E8F5E8',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginBottom: 8,
  },
  milestoneIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  milestoneTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2E7D32',
    textAlign: 'center',
  },
  milestoneDate: {
    fontSize: 12,
    color: '#4CAF50',
    marginTop: 2,
  },
  milestoneDays: {
    fontSize: 10,
    color: '#81C784',
    marginTop: 2,
  },
  achievementsContainer: {
    gap: 8,
  },
  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  achievementIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  achievementContent: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  achievementDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  achievementDate: {
    fontSize: 12,
    color: '#4CAF50',
    marginTop: 4,
  },
  timeline: {
    paddingLeft: 8,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    position: 'relative',
  },
  timelineIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E8F5E8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  timelineIconText: {
    fontSize: 16,
  },
  timelineContent: {
    flex: 1,
    paddingBottom: 16,
  },
  timelineTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  timelineDate: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  timelineLine: {
    position: 'absolute',
    left: 15,
    top: 32,
    width: 2,
    height: 16,
    backgroundColor: '#E0E0E0',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default ProgressVisualization;