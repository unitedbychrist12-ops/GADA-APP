import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
} from 'react-native';
import { progressAPI, WeeklyReport as WeeklyReportData } from '../../services/api/progressAPI';

interface WeeklyReportProps {
  userId: string;
  onClose: () => void;
}

const WeeklyReport: React.FC<WeeklyReportProps> = ({ userId, onClose }) => {
  const [reportData, setReportData] = useState<WeeklyReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWeeklyReport();
  }, [userId]);

  const loadWeeklyReport = async () => {
    try {
      setLoading(true);
      const report = await progressAPI.getWeeklyReport(userId);
      setReportData(report);
    } catch (error) {
      console.error('Failed to load weekly report:', error);
      Alert.alert('Error', 'Failed to load weekly report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (trend: 'improving' | 'stable' | 'declining' | 'worsening') => {
    switch (trend) {
      case 'improving':
        return '📈';
      case 'stable':
        return '➡️';
      case 'declining':
      case 'worsening':
        return '📉';
      default:
        return '➡️';
    }
  };

  const getTrendColor = (trend: 'improving' | 'stable' | 'declining' | 'worsening') => {
    switch (trend) {
      case 'improving':
        return '#4CAF50';
      case 'stable':
        return '#FF9800';
      case 'declining':
      case 'worsening':
        return '#F44336';
      default:
        return '#666';
    }
  };

  const handleShareReport = async () => {
    if (!reportData) return;

    const shareText = `
🌟 My Weekly Recovery Report 🌟

📅 Week: ${new Date(reportData.weekStartDate).toLocaleDateString()} - ${new Date(reportData.weekEndDate).toLocaleDateString()}

✅ Check-ins completed: ${reportData.checkInsCompleted}/7
😊 Average mood: ${reportData.averageMood.toFixed(1)}/10
💪 Average craving control: ${(10 - reportData.averageCraving).toFixed(1)}/10

📈 Mood trend: ${reportData.moodTrend} ${getTrendIcon(reportData.moodTrend)}
📉 Craving trend: ${reportData.cravingTrend} ${getTrendIcon(reportData.cravingTrend)}

🏆 Achievements this week: ${reportData.achievements.length}
🎯 Milestones reached: ${reportData.milestones.length}

Keep going strong! 💪 #RecoveryJourney #GADA
    `.trim();

    try {
      await Share.share({
        message: shareText,
        title: 'My Weekly Recovery Report',
      });
    } catch (error) {
      console.error('Error sharing report:', error);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Generating your weekly report...</Text>
      </View>
    );
  }

  if (!reportData) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Unable to load weekly report</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadWeeklyReport}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Weekly Report</Text>
          <Text style={styles.dateRange}>
            {new Date(reportData.weekStartDate).toLocaleDateString()} - {new Date(reportData.weekEndDate).toLocaleDateString()}
          </Text>
        </View>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* Summary Stats */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{reportData.checkInsCompleted}/7</Text>
          <Text style={styles.summaryLabel}>Check-ins Completed</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{reportData.averageMood.toFixed(1)}</Text>
          <Text style={styles.summaryLabel}>Average Mood</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{(10 - reportData.averageCraving).toFixed(1)}</Text>
          <Text style={styles.summaryLabel}>Craving Control</Text>
        </View>
      </View>

      {/* Trends */}
      <View style={styles.trendsContainer}>
        <Text style={styles.sectionTitle}>This Week's Trends</Text>
        
        <View style={styles.trendItem}>
          <View style={styles.trendHeader}>
            <Text style={styles.trendLabel}>Mood Trend</Text>
            <Text style={styles.trendIcon}>{getTrendIcon(reportData.moodTrend)}</Text>
          </View>
          <Text style={[styles.trendValue, { color: getTrendColor(reportData.moodTrend) }]}>
            {reportData.moodTrend.charAt(0).toUpperCase() + reportData.moodTrend.slice(1)}
          </Text>
        </View>

        <View style={styles.trendItem}>
          <View style={styles.trendHeader}>
            <Text style={styles.trendLabel}>Craving Management</Text>
            <Text style={styles.trendIcon}>{getTrendIcon(reportData.cravingTrend)}</Text>
          </View>
          <Text style={[styles.trendValue, { color: getTrendColor(reportData.cravingTrend) }]}>
            {reportData.cravingTrend.charAt(0).toUpperCase() + reportData.cravingTrend.slice(1)}
          </Text>
        </View>
      </View>

      {/* Achievements */}
      {reportData.achievements.length > 0 && (
        <View style={styles.achievementsContainer}>
          <Text style={styles.sectionTitle}>🏆 Achievements This Week</Text>
          {reportData.achievements.map((achievement, index) => (
            <View key={index} style={styles.achievementItem}>
              <Text style={styles.achievementIcon}>🏅</Text>
              <View style={styles.achievementContent}>
                <Text style={styles.achievementTitle}>{achievement.title}</Text>
                <Text style={styles.achievementDescription}>{achievement.description}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Milestones */}
      {reportData.milestones.length > 0 && (
        <View style={styles.milestonesContainer}>
          <Text style={styles.sectionTitle}>🎯 Milestones Reached</Text>
          {reportData.milestones.map((milestone, index) => (
            <View key={index} style={styles.milestoneItem}>
              <Text style={styles.milestoneIcon}>🌟</Text>
              <View style={styles.milestoneContent}>
                <Text style={styles.milestoneTitle}>
                  {milestone.daysAtAchievement} Days Sober
                </Text>
                <Text style={styles.milestoneDate}>
                  Achieved on {new Date(milestone.achievedDate).toLocaleDateString()}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Insights */}
      {reportData.insights.length > 0 && (
        <View style={styles.insightsContainer}>
          <Text style={styles.sectionTitle}>💡 Insights</Text>
          {reportData.insights.map((insight, index) => (
            <View key={index} style={styles.insightItem}>
              <Text style={styles.insightText}>{insight}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Recommendations */}
      {reportData.recommendations.length > 0 && (
        <View style={styles.recommendationsContainer}>
          <Text style={styles.sectionTitle}>📋 Recommendations</Text>
          {reportData.recommendations.map((recommendation, index) => (
            <View key={index} style={styles.recommendationItem}>
              <Text style={styles.recommendationText}>{recommendation}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.shareButton} onPress={handleShareReport}>
          <Text style={styles.shareButtonText}>Share Report</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 32,
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  dateRange: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 18,
    color: '#666',
  },
  summaryContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  trendsContainer: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  trendItem: {
    marginBottom: 16,
  },
  trendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  trendLabel: {
    fontSize: 14,
    color: '#666',
  },
  trendIcon: {
    fontSize: 16,
  },
  trendValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  achievementsContainer: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  achievementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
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
    fontWeight: '600',
    color: '#333',
  },
  achievementDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  milestonesContainer: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  milestoneItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  milestoneIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  milestoneContent: {
    flex: 1,
  },
  milestoneTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  milestoneDate: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  insightsContainer: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  insightItem: {
    backgroundColor: '#E8F5E8',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  insightText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  recommendationsContainer: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  recommendationItem: {
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  recommendationText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  actionButtons: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  shareButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  shareButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default WeeklyReport;