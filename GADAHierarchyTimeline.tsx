import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Animated,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

interface HierarchyLevel {
  id: string;
  title: string;
  icon: string;
  timeRequirement: string;
  sobrietyDays: number;
  achievements: string[];
  serviceRequirements: string[];
  responsibilities: string[];
  benefits: string[];
  nextLevel?: string;
  color: string;
  description: string;
}

const GADAHierarchyTimeline: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [selectedLevel, setSelectedLevel] = useState<HierarchyLevel | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [userProgress, setUserProgress] = useState({
    currentLevel: 'newcomer',
    daysCompleted: 0,
    achievementsEarned: 0,
    peopleHelped: 0,
  });

  const hierarchyLevels: HierarchyLevel[] = [
    {
      id: 'newcomer',
      title: 'Newcomer',
      icon: '🌱',
      timeRequirement: '0-90 days',
      sobrietyDays: 0,
      achievements: ['First Check-in', 'Week Warrior', 'Monthly Master'],
      serviceRequirements: ['Focus on personal recovery', 'Complete daily check-ins', 'Engage with Guardian'],
      responsibilities: [
        'Daily check-ins and progress tracking',
        'Participate in community discussions',
        'Work with assigned Guardian',
        'Complete virtue vs vice exercises'
      ],
      benefits: [
        'Assigned Guardian for 1-on-1 support',
        'Access to crisis support 24/7',
        'Community celebration of milestones',
        'Progress tracking and analytics'
      ],
      nextLevel: 'warrior',
      color: '#4CAF50',
      description: 'Starting your recovery journey with full community support'
    },
    {
      id: 'warrior',
      title: 'Warrior',
      icon: '⚔️',
      timeRequirement: '90+ days',
      sobrietyDays: 90,
      achievements: ['90-Day Milestone', 'Guardian Training', 'First Mentee Success'],
      serviceRequirements: ['Help 1 newcomer as Guardian', 'Maintain 80%+ check-in consistency', 'Complete Guardian training'],
      responsibilities: [
        'Serve as Guardian to 1-2 newcomers',
        'Provide daily support and encouragement',
        'Respond to crisis situations',
        'Share recovery experience in community'
      ],
      benefits: [
        'Guardian role with newcomers',
        'Access to Guardian training materials',
        'Monthly Guardian meetups',
        'Recognition in community feed',
        'Potential UCM volunteer opportunities'
      ],
      nextLevel: 'captain',
      color: '#2196F3',
      description: 'Battle-tested recovery warrior ready to guide others'
    },
    {
      id: 'captain',
      title: 'Captain',
      icon: '👑',
      timeRequirement: '1+ year',
      sobrietyDays: 365,
      achievements: ['1-Year Milestone', 'Leadership Training', 'Community Builder', 'Meeting Host'],
      serviceRequirements: ['Successfully guide 3+ Warriors', 'Host weekly meetings', 'Complete leadership training', 'Mentor other Guardians'],
      responsibilities: [
        'Lead weekly recovery meetings',
        'Supervise and mentor 3-5 Guardians',
        'Handle complex crisis situations',
        'Represent GADA in community events',
        'Train new Warriors for Guardian roles'
      ],
      benefits: [
        'Meeting leadership privileges',
        'Guardian supervision role',
        'Advanced crisis response training',
        'UCM ministry partnership opportunities',
        'Potential part-time ministry positions',
        'Access to Captain leadership council'
      ],
      nextLevel: 'commander',
      color: '#FF9800',
      description: 'Proven leader guiding the recovery community'
    },
    {
      id: 'commander',
      title: 'Commander',
      icon: '🎖️',
      timeRequirement: '2+ years',
      sobrietyDays: 730,
      achievements: ['2-Year Milestone', 'Regional Leader', 'Program Developer', 'Crisis Expert'],
      serviceRequirements: ['Lead regional community', 'Develop new programs', 'Train Captains', 'Crisis response leadership'],
      responsibilities: [
        'Oversee regional GADA communities',
        'Develop and implement new recovery programs',
        'Train and certify new Captains',
        'Lead crisis response teams',
        'Coordinate with UCM leadership',
        'Manage language-specific communities'
      ],
      benefits: [
        'Regional leadership authority',
        'Program development opportunities',
        'UCM ministry employment consideration',
        'International community coordination',
        'Advanced training and certifications',
        'Potential full-time ministry career path'
      ],
      nextLevel: 'board_member',
      color: '#9C27B0',
      description: 'Regional leader developing programs and training others'
    },
    {
      id: 'board_member',
      title: 'Board Member',
      icon: '⭐',
      timeRequirement: 'Invitation Only',
      sobrietyDays: 1095, // 3+ years typically
      achievements: ['Ministry Calling', 'Global Impact', 'Program Innovation', 'Leadership Excellence'],
      serviceRequirements: ['Invitation by existing board', 'Proven ministry impact', 'Full-time commitment available'],
      responsibilities: [
        'Strategic planning and vision setting',
        'Global GADA expansion and oversight',
        'UCM ministry integration leadership',
        'Fundraising and sustainability planning',
        'Policy development and governance',
        'International partnership development'
      ],
      benefits: [
        'Full-time ministry career opportunity',
        'Global impact and influence',
        'UCM leadership team membership',
        'Competitive ministry salary and benefits',
        'International travel and speaking',
        'Legacy building in recovery ministry'
      ],
      color: '#E91E63',
      description: 'Full-time ministry leadership with global impact'
    }
  ];

  const calculateUserProgress = () => {
    if (!user?.sobrietyDate) return;

    const sobrietyDate = new Date(user.sobrietyDate);
    const currentDate = new Date();
    const daysSober = Math.floor((currentDate.getTime() - sobrietyDate.getTime()) / (1000 * 60 * 60 * 24));

    let currentLevel = 'newcomer';
    if (daysSober >= 1095) currentLevel = 'board_member';
    else if (daysSober >= 730) currentLevel = 'commander';
    else if (daysSober >= 365) currentLevel = 'captain';
    else if (daysSober >= 90) currentLevel = 'warrior';

    setUserProgress({
      currentLevel,
      daysCompleted: daysSober,
      achievementsEarned: 0, // This would come from API
      peopleHelped: 0, // This would come from API
    });
  };

  useEffect(() => {
    calculateUserProgress();
  }, [user]);

  const handleLevelPress = (level: HierarchyLevel) => {
    setSelectedLevel(level);
    setShowModal(true);
  };

  const getProgressToNextLevel = (currentLevel: string) => {
    const currentIndex = hierarchyLevels.findIndex(level => level.id === currentLevel);
    if (currentIndex === -1 || currentIndex === hierarchyLevels.length - 1) return null;

    const nextLevel = hierarchyLevels[currentIndex + 1];
    const daysNeeded = nextLevel.sobrietyDays - userProgress.daysCompleted;
    const progressPercentage = Math.min(100, (userProgress.daysCompleted / nextLevel.sobrietyDays) * 100);

    return {
      nextLevel,
      daysNeeded: Math.max(0, daysNeeded),
      progressPercentage
    };
  };

  const renderLevelCard = (level: HierarchyLevel, index: number) => {
    const isCurrentLevel = level.id === userProgress.currentLevel;
    const isCompleted = hierarchyLevels.findIndex(l => l.id === userProgress.currentLevel) > index;
    const isNext = hierarchyLevels.findIndex(l => l.id === userProgress.currentLevel) + 1 === index;

    return (
      <TouchableOpacity
        key={level.id}
        style={[
          styles.levelCard,
          { borderLeftColor: level.color },
          isCurrentLevel && styles.currentLevelCard,
          isCompleted && styles.completedLevelCard
        ]}
        onPress={() => handleLevelPress(level)}
      >
        <View style={styles.levelHeader}>
          <Text style={styles.levelIcon}>{level.icon}</Text>
          <View style={styles.levelInfo}>
            <Text style={[styles.levelTitle, isCurrentLevel && styles.currentLevelTitle]}>
              {level.title}
            </Text>
            <Text style={styles.levelTime}>{level.timeRequirement}</Text>
            {isCurrentLevel && (
              <Text style={styles.currentLevelBadge}>CURRENT LEVEL</Text>
            )}
            {isNext && (
              <Text style={styles.nextLevelBadge}>NEXT LEVEL</Text>
            )}
            {isCompleted && (
              <Text style={styles.completedBadge}>✓ COMPLETED</Text>
            )}
          </View>
        </View>

        <Text style={styles.levelDescription}>{level.description}</Text>

        <View style={styles.levelStats}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{level.sobrietyDays}</Text>
            <Text style={styles.statLabel}>Days Required</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{level.achievements.length}</Text>
            <Text style={styles.statLabel}>Achievements</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{level.responsibilities.length}</Text>
            <Text style={styles.statLabel}>Responsibilities</Text>
          </View>
        </View>

        {isNext && getProgressToNextLevel(userProgress.currentLevel) && (
          <View style={styles.progressContainer}>
            <Text style={styles.progressText}>
              {getProgressToNextLevel(userProgress.currentLevel)!.daysNeeded} days remaining
            </Text>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${getProgressToNextLevel(userProgress.currentLevel)!.progressPercentage}%`,
                    backgroundColor: level.color
                  }
                ]}
              />
            </View>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderLevelModal = () => {
    if (!selectedLevel) return null;

    return (
      <Modal visible={showModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowModal(false)}>
              <Text style={styles.modalCloseButton}>Close</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{selectedLevel.icon} {selectedLevel.title}</Text>
            <View style={styles.placeholder} />
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            <View style={[styles.modalLevelCard, { borderLeftColor: selectedLevel.color }]}>
              <Text style={styles.modalDescription}>{selectedLevel.description}</Text>
              <Text style={styles.modalTimeRequirement}>{selectedLevel.timeRequirement}</Text>
            </View>

            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitle}>🎯 Service Requirements</Text>
              {selectedLevel.serviceRequirements.map((req, index) => (
                <Text key={index} style={styles.modalListItem}>• {req}</Text>
              ))}
            </View>

            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitle}>📋 Responsibilities</Text>
              {selectedLevel.responsibilities.map((resp, index) => (
                <Text key={index} style={styles.modalListItem}>• {resp}</Text>
              ))}
            </View>

            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitle}>🎁 Benefits & Opportunities</Text>
              {selectedLevel.benefits.map((benefit, index) => (
                <Text key={index} style={styles.modalListItem}>• {benefit}</Text>
              ))}
            </View>

            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitle}>🏆 Key Achievements</Text>
              {selectedLevel.achievements.map((achievement, index) => (
                <Text key={index} style={styles.modalListItem}>• {achievement}</Text>
              ))}
            </View>

            {selectedLevel.nextLevel && (
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>⬆️ Path to Next Level</Text>
                <Text style={styles.modalNextLevel}>
                  Complete all requirements to advance to {hierarchyLevels.find(l => l.id === selectedLevel.nextLevel)?.title}
                </Text>
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🚀 GADA Leadership Path</Text>
        <Text style={styles.headerSubtitle}>
          From Recovery to Ministry Leadership - Your Journey of Growth and Service
        </Text>
      </View>

      <View style={styles.userProgressCard}>
        <Text style={styles.userProgressTitle}>Your Current Progress</Text>
        <View style={styles.userProgressStats}>
          <View style={styles.userStat}>
            <Text style={styles.userStatNumber}>{userProgress.daysCompleted}</Text>
            <Text style={styles.userStatLabel}>Days Sober</Text>
          </View>
          <View style={styles.userStat}>
            <Text style={styles.userStatNumber}>{userProgress.achievementsEarned}</Text>
            <Text style={styles.userStatLabel}>Achievements</Text>
          </View>
          <View style={styles.userStat}>
            <Text style={styles.userStatNumber}>{userProgress.peopleHelped}</Text>
            <Text style={styles.userStatLabel}>People Helped</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.timelineContainer} showsVerticalScrollIndicator={false}>
        {hierarchyLevels.map(renderLevelCard)}
        
        <View style={styles.ministryCallout}>
          <Text style={styles.calloutTitle}>🌟 Ministry Career Opportunities</Text>
          <Text style={styles.calloutText}>
            GADA isn't just about recovery - it's about building a sustainable ministry career. 
            As you grow in leadership, you'll have opportunities to work full-time in recovery ministry, 
            earning a living while making a global impact in people's lives.
          </Text>
        </View>
      </ScrollView>

      {renderLevelModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  userProgressCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  userProgressTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  userProgressStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  userStat: {
    alignItems: 'center',
  },
  userStatNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  userStatLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  timelineContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  levelCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  currentLevelCard: {
    borderWidth: 2,
    borderColor: '#4CAF50',
    backgroundColor: '#F8FFF8',
  },
  completedLevelCard: {
    backgroundColor: '#F0F0F0',
  },
  levelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  levelIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  levelInfo: {
    flex: 1,
  },
  levelTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  currentLevelTitle: {
    color: '#4CAF50',
  },
  levelTime: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  currentLevelBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#4CAF50',
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  nextLevelBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FF9800',
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  completedBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#666',
    backgroundColor: '#E0E0E0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  levelDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 16,
  },
  levelStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  statLabel: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
  progressContainer: {
    marginTop: 12,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  ministryCallout: {
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 20,
    marginVertical: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  calloutTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 12,
  },
  calloutText: {
    fontSize: 14,
    color: '#1976D2',
    lineHeight: 20,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalCloseButton: {
    fontSize: 16,
    color: '#666',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  placeholder: {
    width: 60,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  modalLevelCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    borderLeftWidth: 4,
  },
  modalDescription: {
    fontSize: 16,
    color: '#333',
    lineHeight: 22,
    marginBottom: 12,
  },
  modalTimeRequirement: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  modalSection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  modalListItem: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 8,
  },
  modalNextLevel: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '600',
  },
});

export default GADAHierarchyTimeline;