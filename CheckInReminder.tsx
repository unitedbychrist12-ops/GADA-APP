import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Animated,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { progressAPI } from '../../services/api/progressAPI';

interface CheckInReminderProps {
  onCheckInPress: () => void;
  style?: any;
}

const CheckInReminder: React.FC<CheckInReminderProps> = ({ onCheckInPress, style }) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [hasCheckedInToday, setHasCheckedInToday] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentStreak, setCurrentStreak] = useState(0);
  
  // Animation values
  const pulseAnim = new Animated.Value(1);
  const fadeAnim = new Animated.Value(0);

  useEffect(() => {
    if (user?.id) {
      checkTodayStatus();
    }
  }, [user?.id]);

  useEffect(() => {
    if (!hasCheckedInToday) {
      // Start pulsing animation for reminder
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulseAnimation.start();

      return () => pulseAnimation.stop();
    }
  }, [hasCheckedInToday]);

  useEffect(() => {
    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  const checkTodayStatus = async () => {
    try {
      setLoading(true);
      const [history, stats] = await Promise.all([
        progressAPI.getCheckInHistory(user!.id, 1),
        progressAPI.getProgressStats(user!.id)
      ]);

      const today = new Date().toDateString();
      const hasCheckedIn = history.length > 0 && 
        new Date(history[0].checkInDate).toDateString() === today;
      
      setHasCheckedInToday(hasCheckedIn);
      setCurrentStreak(stats.currentStreak || 0);
    } catch (error) {
      console.error('Failed to check today\'s status:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTimeBasedGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getMotivationalMessage = () => {
    if (hasCheckedInToday) {
      if (currentStreak === 1) {
        return "Great start! You've completed today's check-in. 🌟";
      } else if (currentStreak < 7) {
        return `Amazing! ${currentStreak} days strong. Keep building that habit! 💪`;
      } else if (currentStreak < 30) {
        return `Incredible consistency! ${currentStreak} days in a row. You're unstoppable! 🔥`;
      } else {
        return `Legendary dedication! ${currentStreak} days of consistency. You're an inspiration! 🏆`;
      }
    } else {
      if (currentStreak === 0) {
        return "Ready to start your check-in journey? Every expert was once a beginner! 🌱";
      } else {
        return `Don't break your ${currentStreak}-day streak! Your future self will thank you. ⚡`;
      }
    }
  };

  const handleReminderPress = () => {
    if (hasCheckedInToday) {
      Alert.alert(
        'Already Complete! ✅',
        'You\'ve already completed your daily check-in today. Great job staying consistent!',
        [
          { text: 'View Progress', onPress: () => {
            // Navigate to progress screen
            console.log('Navigate to progress screen');
          }},
          { text: 'OK', style: 'cancel' }
        ]
      );
    } else {
      onCheckInPress();
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer, style]}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <Animated.View 
      style={[
        styles.container,
        hasCheckedInToday ? styles.completedContainer : styles.reminderContainer,
        style,
        { 
          opacity: fadeAnim,
          transform: [{ scale: hasCheckedInToday ? 1 : pulseAnim }]
        }
      ]}
    >
      <TouchableOpacity
        style={styles.content}
        onPress={handleReminderPress}
        activeOpacity={0.8}
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>
            {getTimeBasedGreeting()}, {user?.username || 'Friend'}!
          </Text>
          <Text style={styles.icon}>
            {hasCheckedInToday ? '✅' : '📝'}
          </Text>
        </View>

        <Text style={styles.message}>
          {getMotivationalMessage()}
        </Text>

        {!hasCheckedInToday && (
          <View style={styles.actionContainer}>
            <Text style={styles.actionText}>
              Tap to complete your daily check-in
            </Text>
            <Text style={styles.actionArrow}>→</Text>
          </View>
        )}

        {hasCheckedInToday && currentStreak > 0 && (
          <View style={styles.streakContainer}>
            <Text style={styles.streakText}>
              🔥 {currentStreak} day{currentStreak !== 1 ? 's' : ''} streak
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    margin: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  loadingContainer: {
    backgroundColor: '#F8F9FA',
    padding: 20,
    alignItems: 'center',
  },
  reminderContainer: {
    backgroundColor: '#E3F2FD',
    borderWidth: 2,
    borderColor: '#2196F3',
  },
  completedContainer: {
    backgroundColor: '#E8F5E8',
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  greeting: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  icon: {
    fontSize: 24,
  },
  message: {
    fontSize: 16,
    color: '#555',
    lineHeight: 22,
    marginBottom: 16,
  },
  actionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(33, 150, 243, 0.1)',
    borderRadius: 8,
    padding: 12,
  },
  actionText: {
    fontSize: 14,
    color: '#1976D2',
    fontWeight: '600',
    flex: 1,
  },
  actionArrow: {
    fontSize: 16,
    color: '#1976D2',
    fontWeight: 'bold',
  },
  streakContainer: {
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  streakText: {
    fontSize: 14,
    color: '#2E7D32',
    fontWeight: '600',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
});

export default CheckInReminder;