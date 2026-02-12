import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { Milestone } from '../../types';

interface MilestoneCelebrationProps {
  milestone: Milestone;
  onCelebrate: () => void;
  onDismiss: () => void;
}

const MilestoneCelebration: React.FC<MilestoneCelebrationProps> = ({
  milestone,
  onCelebrate,
  onDismiss,
}) => {
  const [slideAnim] = useState(new Animated.Value(-100));
  const [scaleAnim] = useState(new Animated.Value(0.8));
  const [pulseAnim] = useState(new Animated.Value(1));

  useEffect(() => {
    // Slide in animation
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Pulse animation for attention
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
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

    return () => {
      pulseAnimation.stop();
    };
  }, []);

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
      case 'days_7': return 'First Week Strong!';
      case 'days_30': return 'One Month Milestone!';
      case 'days_90': return 'Three Months Clean!';
      case 'days_180': return 'Six Months Sober!';
      case 'days_365': return 'One Year Champion!';
      case 'years_multiple': return 'Multi-Year Warrior!';
      default: return 'Milestone Achieved!';
    }
  };

  const getMilestoneColor = (type: string): string => {
    switch (type) {
      case 'days_7': return '#8BC34A';
      case 'days_30': return '#4CAF50';
      case 'days_90': return '#2E7D32';
      case 'days_180': return '#FF9800';
      case 'days_365': return '#FFD700';
      case 'years_multiple': return '#9C27B0';
      default: return '#4CAF50';
    }
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [
            { translateY: slideAnim },
            { scale: scaleAnim },
          ],
        },
      ]}
    >
      <Animated.View
        style={[
          styles.card,
          {
            borderLeftColor: getMilestoneColor(milestone.type),
            transform: [{ scale: pulseAnim }],
          },
        ]}
      >
        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>{getMilestoneIcon(milestone.type)}</Text>
            <View style={styles.sparkles}>
              <Text style={styles.sparkle}>✨</Text>
              <Text style={styles.sparkle}>✨</Text>
              <Text style={styles.sparkle}>✨</Text>
            </View>
          </View>
          
          <View style={styles.textContainer}>
            <Text style={styles.congratsText}>🎉 MILESTONE ACHIEVED! 🎉</Text>
            <Text style={styles.title}>{getMilestoneTitle(milestone.type)}</Text>
            <Text style={styles.daysText}>
              {milestone.daysAtAchievement} Days Clean & Sober
            </Text>
            <Text style={styles.message}>
              Your dedication is inspiring! Tap to celebrate this amazing achievement.
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, styles.celebrateButton]}
            onPress={onCelebrate}
          >
            <Text style={styles.celebrateButtonText}>🎊 Celebrate!</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.button, styles.dismissButton]}
            onPress={onDismiss}
          >
            <Text style={styles.dismissButtonText}>Later</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    paddingHorizontal: 16,
    paddingTop: 60, // Account for status bar
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderLeftWidth: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  content: {
    padding: 20,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 16,
    position: 'relative',
  },
  icon: {
    fontSize: 48,
  },
  sparkles: {
    position: 'absolute',
    top: -10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  sparkle: {
    fontSize: 16,
    opacity: 0.8,
  },
  textContainer: {
    alignItems: 'center',
  },
  congratsText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FF9800',
    marginBottom: 8,
    textAlign: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2E7D32',
    textAlign: 'center',
    marginBottom: 8,
  },
  daysText: {
    fontSize: 18,
    color: '#4CAF50',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 12,
  },
  message: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  celebrateButton: {
    backgroundColor: '#4CAF50',
  },
  dismissButton: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  celebrateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dismissButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MilestoneCelebration;