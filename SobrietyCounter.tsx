import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import Svg, { Circle, Text as SvgText } from 'react-native-svg';

interface SobrietyCounterProps {
  sobrietyDate: Date;
  nextMilestone?: {
    type: string;
    daysRemaining: number;
    totalDays: number;
  };
}

const SobrietyCounter: React.FC<SobrietyCounterProps> = ({
  sobrietyDate,
  nextMilestone,
}) => {
  const [currentDays, setCurrentDays] = useState(0);
  const [animatedValue] = useState(new Animated.Value(0));
  const screenWidth = Dimensions.get('window').width;
  const circleSize = screenWidth * 0.6;
  const radius = circleSize / 2 - 20;
  const circumference = 2 * Math.PI * radius;

  // Calculate days sober
  useEffect(() => {
    const calculateDays = () => {
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - sobrietyDate.getTime());
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      setCurrentDays(diffDays);
    };

    calculateDays();
    const interval = setInterval(calculateDays, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [sobrietyDate]);

  // Animate progress ring
  useEffect(() => {
    if (nextMilestone) {
      const progress = 1 - (nextMilestone.daysRemaining / nextMilestone.totalDays);
      Animated.timing(animatedValue, {
        toValue: progress,
        duration: 1000,
        useNativeDriver: false,
      }).start();
    }
  }, [nextMilestone, animatedValue]);

  const formatDays = (days: number): string => {
    if (days === 0) return 'Today is Day 1!';
    if (days === 1) return '1 Day Strong';
    if (days < 30) return `${days} Days Strong`;
    
    const months = Math.floor(days / 30);
    const remainingDays = days % 30;
    
    if (days < 365) {
      if (remainingDays === 0) {
        return months === 1 ? '1 Month Strong' : `${months} Months Strong`;
      }
      return `${months}m ${remainingDays}d Strong`;
    }
    
    const years = Math.floor(days / 365);
    const remainingMonths = Math.floor((days % 365) / 30);
    
    if (remainingMonths === 0) {
      return years === 1 ? '1 Year Strong' : `${years} Years Strong`;
    }
    return `${years}y ${remainingMonths}m Strong`;
  };

  const getMilestoneMessage = (): string => {
    if (!nextMilestone) return 'Keep going strong! 💪';
    
    const { type, daysRemaining } = nextMilestone;
    
    if (daysRemaining === 0) {
      return `🎉 Milestone Achieved! ${type.replace('days_', '')} days!`;
    }
    
    if (daysRemaining === 1) {
      return `Tomorrow you reach ${type.replace('days_', '')} days! 🌟`;
    }
    
    return `${daysRemaining} days until ${type.replace('days_', '')} day milestone`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.circleContainer}>
        <Svg width={circleSize} height={circleSize}>
          {/* Background circle */}
          <Circle
            cx={circleSize / 2}
            cy={circleSize / 2}
            r={radius}
            stroke="#E8F5E8"
            strokeWidth="8"
            fill="transparent"
          />
          
          {/* Progress circle */}
          {nextMilestone && (
            <Animated.View>
              <Circle
                cx={circleSize / 2}
                cy={circleSize / 2}
                r={radius}
                stroke="#4CAF50"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={animatedValue.interpolate({
                  inputRange: [0, 1],
                  outputRange: [circumference, 0],
                })}
                strokeLinecap="round"
                transform={`rotate(-90 ${circleSize / 2} ${circleSize / 2})`}
              />
            </Animated.View>
          )}
        </Svg>
        
        {/* Center content */}
        <View style={styles.centerContent}>
          <Text style={styles.daysNumber}>{currentDays}</Text>
          <Text style={styles.daysLabel}>
            {currentDays === 1 ? 'Day' : 'Days'}
          </Text>
          <Text style={styles.statusText}>Clean & Sober</Text>
        </View>
      </View>
      
      <View style={styles.messageContainer}>
        <Text style={styles.mainMessage}>{formatDays(currentDays)}</Text>
        <Text style={styles.milestoneMessage}>{getMilestoneMessage()}</Text>
      </View>
      
      {nextMilestone && (
        <View style={styles.progressInfo}>
          <Text style={styles.progressLabel}>
            Progress to {nextMilestone.type.replace('days_', '')} days
          </Text>
          <View style={styles.progressBar}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  width: animatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%'],
                  }),
                },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {nextMilestone.totalDays - nextMilestone.daysRemaining} / {nextMilestone.totalDays} days
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  circleContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  centerContent: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  daysNumber: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#2E7D32',
    textAlign: 'center',
  },
  daysLabel: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '600',
    marginTop: -5,
  },
  statusText: {
    fontSize: 12,
    color: '#81C784',
    marginTop: 4,
  },
  messageContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  mainMessage: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2E7D32',
    textAlign: 'center',
    marginBottom: 8,
  },
  milestoneMessage: {
    fontSize: 16,
    color: '#4CAF50',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  progressInfo: {
    width: '90%',
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#E8F5E8',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
  },
});

export default SobrietyCounter;