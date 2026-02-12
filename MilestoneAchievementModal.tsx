import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
  Dimensions,
  Share,
} from 'react-native';
import { Milestone, Achievement } from '../../types';

interface MilestoneAchievementModalProps {
  visible: boolean;
  milestone?: Milestone;
  achievements?: Achievement[];
  onClose: () => void;
  onShare?: () => void;
  onCelebrate?: () => void;
}

const MilestoneAchievementModal: React.FC<MilestoneAchievementModalProps> = ({
  visible,
  milestone,
  achievements = [],
  onClose,
  onShare,
  onCelebrate,
}) => {
  const [scaleAnim] = useState(new Animated.Value(0));
  const [fadeAnim] = useState(new Animated.Value(0));
  const [confettiAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    if (visible) {
      // Start celebration animation
      Animated.sequence([
        Animated.parallel([
          Animated.spring(scaleAnim, {
            toValue: 1,
            tension: 50,
            friction: 8,
            useNativeDriver: true,
          }),
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(confettiAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Reset animations
      scaleAnim.setValue(0);
      fadeAnim.setValue(0);
      confettiAnim.setValue(0);
    }
  }, [visible]);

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

  const getMilestoneMessage = (type: string, days: number): string => {
    switch (type) {
      case 'days_7':
        return 'You\'ve completed your first week! This is where the real journey begins. Every day you choose recovery is a victory.';
      case 'days_30':
        return 'One month of sobriety! You\'ve proven to yourself that change is possible. Your strength is inspiring others.';
      case 'days_90':
        return 'Three months clean! You\'ve built new habits and shown incredible resilience. Your recovery is taking root.';
      case 'days_180':
        return 'Six months sober! You\'ve weathered storms and celebrated victories. Your transformation is remarkable.';
      case 'days_365':
        return 'One full year! You\'ve proven that recovery is not just possible, but sustainable. You are a beacon of hope.';
      case 'years_multiple':
        return `${Math.floor(days / 365)} years of sobriety! Your journey continues to inspire and your wisdom helps others find their path.`;
      default:
        return 'Another milestone reached! Your dedication to recovery is changing your life and inspiring others.';
    }
  };

  const handleShare = async () => {
    if (!milestone) return;

    const message = `🎉 I just reached ${getMilestoneTitle(milestone.type)} in my recovery journey! ${milestone.daysAtAchievement} days clean and sober. #Recovery #GADA #OneDay AtATime`;

    try {
      await Share.share({
        message,
        title: 'Recovery Milestone Achievement',
      });
      onShare?.();
    } catch (error) {
      console.error('Error sharing milestone:', error);
    }
  };

  const renderConfetti = () => {
    const confettiPieces = Array.from({ length: 20 }, (_, i) => (
      <Animated.View
        key={i}
        style={[
          styles.confettiPiece,
          {
            left: Math.random() * Dimensions.get('window').width,
            backgroundColor: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'][i % 5],
            transform: [
              {
                translateY: confettiAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-50, Dimensions.get('window').height + 50],
                }),
              },
              {
                rotate: confettiAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '360deg'],
                }),
              },
            ],
          },
        ]}
      />
    ));

    return <View style={styles.confettiContainer}>{confettiPieces}</View>;
  };

  if (!milestone) return null;

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        {renderConfetti()}
        
        <Animated.View
          style={[
            styles.modalContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={styles.header}>
            <Text style={styles.celebrationText}>🎉 CONGRATULATIONS! 🎉</Text>
            <Text style={styles.milestoneIcon}>
              {getMilestoneIcon(milestone.type)}
            </Text>
            <Text style={styles.milestoneTitle}>
              {getMilestoneTitle(milestone.type)}
            </Text>
            <Text style={styles.daysCount}>
              {milestone.daysAtAchievement} Days Clean & Sober
            </Text>
          </View>

          <View style={styles.content}>
            <Text style={styles.message}>
              {getMilestoneMessage(milestone.type, milestone.daysAtAchievement)}
            </Text>

            {achievements.length > 0 && (
              <View style={styles.achievementsSection}>
                <Text style={styles.achievementsTitle}>🏅 New Achievements Unlocked:</Text>
                {achievements.map((achievement) => (
                  <View key={achievement.id} style={styles.achievementItem}>
                    <Text style={styles.achievementIcon}>🎖️</Text>
                    <View style={styles.achievementContent}>
                      <Text style={styles.achievementName}>{achievement.title}</Text>
                      <Text style={styles.achievementDescription}>
                        {achievement.description}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.shareButton]}
              onPress={handleShare}
            >
              <Text style={styles.actionButtonText}>📱 Share Achievement</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.celebrateButton]}
              onPress={() => {
                onCelebrate?.();
                onClose();
              }}
            >
              <Text style={styles.actionButtonText}>🎊 Celebrate</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.continueButton]}
              onPress={onClose}
            >
              <Text style={styles.actionButtonText}>Continue Journey</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confettiContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  confettiPiece: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    margin: 20,
    maxWidth: 400,
    width: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  header: {
    alignItems: 'center',
    paddingTop: 30,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#E8F5E8',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  celebrationText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 10,
    textAlign: 'center',
  },
  milestoneIcon: {
    fontSize: 60,
    marginBottom: 10,
  },
  milestoneTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2E7D32',
    textAlign: 'center',
    marginBottom: 8,
  },
  daysCount: {
    fontSize: 18,
    color: '#4CAF50',
    fontWeight: '600',
    textAlign: 'center',
  },
  content: {
    padding: 20,
  },
  message: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 20,
  },
  achievementsSection: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginTop: 10,
  },
  achievementsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 12,
  },
  achievementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  achievementIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  achievementContent: {
    flex: 1,
  },
  achievementName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  achievementDescription: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  actions: {
    padding: 20,
    paddingTop: 0,
    gap: 10,
  },
  actionButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareButton: {
    backgroundColor: '#2196F3',
  },
  celebrateButton: {
    backgroundColor: '#FF9800',
  },
  continueButton: {
    backgroundColor: '#4CAF50',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MilestoneAchievementModal;