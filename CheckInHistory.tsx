import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { progressAPI, CheckInResponse } from '../../services/api/progressAPI';

interface CheckInHistoryProps {
  userId?: string;
  limit?: number;
}

const CheckInHistory: React.FC<CheckInHistoryProps> = ({ userId, limit = 30 }) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const targetUserId = userId || user?.id;
  
  const [checkIns, setCheckIns] = useState<CheckInResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentStreak, setCurrentStreak] = useState(0);

  useEffect(() => {
    if (targetUserId) {
      loadCheckInHistory();
    }
  }, [targetUserId, limit]);

  const loadCheckInHistory = async () => {
    try {
      setLoading(true);
      const history = await progressAPI.getCheckInHistory(targetUserId!, limit);
      setCheckIns(history);
      calculateStreak(history);
    } catch (error) {
      console.error('Failed to load check-in history:', error);
      Alert.alert('Error', 'Failed to load check-in history.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const calculateStreak = (history: CheckInResponse[]) => {
    if (history.length === 0) {
      setCurrentStreak(0);
      return;
    }

    let streak = 0;
    const today = new Date();
    
    // Sort by date descending
    const sortedHistory = [...history].sort((a, b) => 
      new Date(b.checkInDate).getTime() - new Date(a.checkInDate).getTime()
    );

    for (let i = 0; i < sortedHistory.length; i++) {
      const checkInDate = new Date(sortedHistory[i].checkInDate);
      const expectedDate = new Date(today);
      expectedDate.setDate(today.getDate() - i);
      
      // Check if this check-in is for the expected consecutive day
      if (checkInDate.toDateString() === expectedDate.toDateString()) {
        streak++;
      } else {
        break;
      }
    }

    setCurrentStreak(streak);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadCheckInHistory();
  };

  const getMoodEmoji = (mood: number) => {
    if (mood <= 2) return '😢';
    if (mood <= 4) return '😕';
    if (mood <= 6) return '😐';
    if (mood <= 8) return '🙂';
    return '😊';
  };

  const getCravingColor = (craving: number) => {
    if (craving <= 3) return '#4CAF50';
    if (craving <= 6) return '#FF9800';
    return '#F44336';
  };

  const getMoodColor = (mood: number) => {
    if (mood <= 3) return '#F44336';
    if (mood <= 6) return '#FF9800';
    return '#4CAF50';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  const renderCheckInItem = (checkIn: CheckInResponse, index: number) => (
    <View key={checkIn.id} style={styles.checkInItem}>
      <View style={styles.checkInHeader}>
        <Text style={styles.checkInDate}>{formatDate(checkIn.checkInDate)}</Text>
        <View style={styles.metricsContainer}>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Mood</Text>
            <View style={styles.metricValue}>
              <Text style={[styles.metricNumber, { color: getMoodColor(checkIn.moodLevel) }]}>
                {checkIn.moodLevel}
              </Text>
              <Text style={styles.metricEmoji}>{getMoodEmoji(checkIn.moodLevel)}</Text>
            </View>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Cravings</Text>
            <View style={styles.metricValue}>
              <Text style={[styles.metricNumber, { color: getCravingColor(checkIn.cravingLevel) }]}>
                {checkIn.cravingLevel}
              </Text>
              {checkIn.cravingLevel >= 7 && <Text style={styles.metricEmoji}>⚠️</Text>}
            </View>
          </View>
        </View>
      </View>

      {checkIn.gratitudeEntry && (
        <View style={styles.entryContainer}>
          <Text style={styles.entryLabel}>🙏 Gratitude:</Text>
          <Text style={styles.entryText}>{checkIn.gratitudeEntry}</Text>
        </View>
      )}

      {checkIn.dailyGoal && (
        <View style={styles.entryContainer}>
          <Text style={styles.entryLabel}>🎯 Goal:</Text>
          <Text style={styles.entryText}>{checkIn.dailyGoal}</Text>
        </View>
      )}

      {checkIn.triggerAwareness && (
        <View style={styles.entryContainer}>
          <Text style={styles.entryLabel}>🧠 Triggers:</Text>
          <Text style={styles.entryText}>{checkIn.triggerAwareness}</Text>
        </View>
      )}
    </View>
  );

  const renderStreakCard = () => (
    <View style={styles.streakCard}>
      <Text style={styles.streakIcon}>🔥</Text>
      <View style={styles.streakInfo}>
        <Text style={styles.streakNumber}>{currentStreak}</Text>
        <Text style={styles.streakLabel}>
          Day{currentStreak !== 1 ? 's' : ''} Streak
        </Text>
      </View>
      <Text style={styles.streakMessage}>
        {currentStreak === 0 
          ? 'Start your check-in streak today!'
          : currentStreak === 1
          ? 'Great start! Keep it going!'
          : currentStreak < 7
          ? 'Building momentum! 💪'
          : currentStreak < 30
          ? 'Amazing consistency! 🌟'
          : 'Incredible dedication! 🏆'
        }
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading check-in history...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          colors={['#4CAF50']}
          tintColor="#4CAF50"
        />
      }
      showsVerticalScrollIndicator={false}
    >
      {renderStreakCard()}

      <View style={styles.historyHeader}>
        <Text style={styles.historyTitle}>Check-In History</Text>
        <Text style={styles.historySubtitle}>
          {checkIns.length} check-in{checkIns.length !== 1 ? 's' : ''} in the last {limit} days
        </Text>
      </View>

      {checkIns.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateIcon}>📝</Text>
          <Text style={styles.emptyStateTitle}>No Check-Ins Yet</Text>
          <Text style={styles.emptyStateMessage}>
            Start your daily check-in routine to track your progress and build consistency.
          </Text>
        </View>
      ) : (
        <View style={styles.historyList}>
          {checkIns.map(renderCheckInItem)}
        </View>
      )}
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
  streakCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  streakIcon: {
    fontSize: 48,
    marginBottom: 8,
  },
  streakInfo: {
    alignItems: 'center',
    marginBottom: 12,
  },
  streakNumber: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  streakLabel: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  streakMessage: {
    fontSize: 14,
    color: '#4CAF50',
    textAlign: 'center',
    fontWeight: '500',
  },
  historyHeader: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  historyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  historySubtitle: {
    fontSize: 14,
    color: '#666',
  },
  historyList: {
    paddingHorizontal: 16,
  },
  checkInItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  checkInHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  checkInDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  metricsContainer: {
    flexDirection: 'row',
    gap: 16,
  },
  metric: {
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  metricValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricNumber: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  metricEmoji: {
    fontSize: 14,
  },
  entryContainer: {
    marginBottom: 8,
  },
  entryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  entryText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default CheckInHistory;