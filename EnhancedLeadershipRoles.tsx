import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  TextInput,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

interface LeadershipRole {
  id: string;
  title: string;
  icon: string;
  timeRequirement: string;
  sobrietyDays: number;
  description: string;
  keyResponsibilities: string[];
  mentorshipFocus: string;
  leadershipScope: string;
  careerBenefits: string[];
  requirements: string[];
  nextLevel?: string;
  color: string;
  isAvailable: boolean;
}

interface LanguageCommunityStats {
  languageCode: string;
  languageName: string;
  flag: string;
  totalUsers: number;
  guardians: number;
  captains: number;
  commanders: number;
  needsGuardians: number;
  needsCaptains: number;
}

const EnhancedLeadershipRoles: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [selectedRole, setSelectedRole] = useState<LeadershipRole | null>(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [applicationText, setApplicationText] = useState('');
  const [selectedLanguageCommunity, setSelectedLanguageCommunity] = useState('en');
  const [languageStats, setLanguageStats] = useState<LanguageCommunityStats[]>([]);

  // All available mentorship role options for Warriors
  const mentorshipRoles = [
    { id: 'guardian', title: 'Guardian', icon: '🛡️', description: 'Someone who protects and guides' },
    { id: 'guide', title: 'Guide', icon: '🧭', description: 'Someone who shows the way' },
    { id: 'mentor', title: 'Mentor', icon: '🎯', description: 'Classic but powerful' },
    { id: 'champion', title: 'Champion', icon: '🏆', description: 'Someone who fights for you' },
    { id: 'ally', title: 'Ally', icon: '🤝', description: 'Someone who stands with you' },
  ];

  // All available leadership role options for Captains
  const leadershipRoles = [
    { id: 'warrior', title: 'Warrior', icon: '⚔️', description: 'Battle-tested recovery fighter' },
    { id: 'captain', title: 'Captain', icon: '👑', description: 'Leads the ship through storms' },
    { id: 'commander', title: 'Commander', icon: '🎖️', description: 'Military-style leadership' },
    { id: 'beacon', title: 'Beacon', icon: '🔥', description: 'Light that guides others' },
    { id: 'pathfinder', title: 'Pathfinder', icon: '🗺️', description: 'Blazes trails for others' },
  ];

  const hierarchyLevels: LeadershipRole[] = [
    // NEWCOMER LEVEL (0-90 days)
    {
      id: 'newcomer',
      title: 'Newcomer',
      icon: '🌱',
      timeRequirement: '0-90 days',
      sobrietyDays: 0,
      description: 'Starting your recovery journey with full community support',
      keyResponsibilities: [
        'Focus on personal recovery and healing',
        'Complete daily check-ins consistently',
        'Engage with assigned Guardian/Guide/Mentor',
        'Participate in community discussions',
        'Complete virtue vs vice exercises'
      ],
      mentorshipFocus: 'Personal recovery and foundation building',
      leadershipScope: 'Self-focused growth',
      careerBenefits: [
        'Assigned personal mentor for 1-on-1 support',
        'Access to crisis support 24/7',
        'Community celebration of milestones',
        'Progress tracking and analytics',
        'Foundation for future leadership'
      ],
      requirements: [
        'Register on GADA platform',
        'Set sobriety date and goals',
        'Complete initial assessment',
        'Commit to daily check-ins',
        'Engage with community support'
      ],
      nextLevel: 'warrior',
      color: '#4CAF50',
      isAvailable: false, // Starting level
    },

    // WARRIOR LEVEL (90+ days) - Can choose mentorship role
    {
      id: 'warrior',
      title: 'Warrior',
      icon: '⚔️',
      timeRequirement: '90+ days',
      sobrietyDays: 90,
      description: 'Battle-tested recovery fighter ready to guide others. Choose your mentorship style!',
      keyResponsibilities: [
        'Serve as Guardian/Guide/Mentor to 1-3 newcomers',
        'Provide daily support and encouragement',
        'Respond to crisis situations',
        'Share recovery experience and wisdom',
        'Guide newcomers through virtue vs vice exercises'
      ],
      mentorshipFocus: 'Individual newcomer guidance and crisis support',
      leadershipScope: 'Personal mentorship (1-3 people)',
      careerBenefits: [
        'Choose your mentorship role: Guardian 🛡️, Guide 🧭, Mentor 🎯, Champion 🏆, or Ally 🤝',
        'Specialized training for your chosen role',
        'Monthly mentorship meetups and support',
        'Recognition in community feed',
        'UCM volunteer opportunity pathway'
      ],
      requirements: [
        '90+ days of continuous sobriety',
        '80%+ daily check-in consistency',
        'Complete mentorship training program',
        'Demonstrate emotional stability',
        'Choose and commit to mentorship role'
      ],
      nextLevel: 'captain',
      color: '#2196F3',
      isAvailable: true,
    },

    // CAPTAIN LEVEL (1+ year) - Can choose leadership style
    {
      id: 'captain',
      title: 'Captain',
      icon: '👑',
      timeRequirement: '1+ year',
      sobrietyDays: 365,
      description: 'Community leader who leads the ship through storms. Choose your leadership style!',
      keyResponsibilities: [
        'Host weekly virtual recovery meetings',
        'Supervise and mentor 3-8 Warriors',
        'Moderate community discussions',
        'Organize community events and challenges',
        'Handle complex crisis situations'
      ],
      mentorshipFocus: 'Warrior supervision and meeting leadership',
      leadershipScope: 'Community leadership (20-50 people)',
      careerBenefits: [
        'Choose your leadership style: Captain 👑, Commander 🎖️, Beacon 🔥, or Pathfinder 🗺️',
        'Meeting leadership privileges',
        'Warrior supervision training',
        'UCM ministry partnership opportunities',
        'Potential part-time ministry positions'
      ],
      requirements: [
        '1+ year of continuous sobriety',
        'Successfully guided 3+ newcomers as Warrior',
        'Complete leadership training program',
        'Demonstrate meeting facilitation skills',
        'Strong community engagement record'
      ],
      nextLevel: 'board_member',
      color: '#FF9800',
      isAvailable: true,
    },

    // BOARD MEMBER LEVEL (Invitation Only)
    {
      id: 'board_member',
      title: 'Board Member',
      icon: '⭐',
      timeRequirement: 'Invitation Only',
      sobrietyDays: 1095, // 3+ years typically
      description: 'Full-time ministry leader with global impact and UCM integration',
      keyResponsibilities: [
        'Strategic planning and vision setting',
        'Global GADA expansion and oversight',
        'UCM ministry integration leadership',
        'Fundraising and sustainability planning',
        'International partnership development'
      ],
      mentorshipFocus: 'Global ministry leadership and strategy',
      leadershipScope: 'Global leadership (1000+ people)',
      careerBenefits: [
        'Full-time ministry career opportunity',
        'Competitive salary and benefits package',
        'Global impact and influence',
        'International travel and speaking',
        'Legacy building in recovery ministry'
      ],
      requirements: [
        '3+ years of continuous sobriety',
        'Exceptional Captain performance',
        'Proven ministry calling and impact',
        'Board invitation and approval',
        'Full-time commitment availability'
      ],
      color: '#E91E63',
      isAvailable: false, // Invitation only
    },
  ];

  // Mock language community data - would come from API
  const mockLanguageStats: LanguageCommunityStats[] = [
    { languageCode: 'en', languageName: 'English', flag: '🇺🇸', totalUsers: 15420, guardians: 234, captains: 45, commanders: 8, needsGuardians: 89, needsCaptains: 12 },
    { languageCode: 'es', languageName: 'Español', flag: '🇪🇸', totalUsers: 8930, guardians: 123, captains: 23, commanders: 4, needsGuardians: 67, needsCaptains: 8 },
    { languageCode: 'fr', languageName: 'Français', flag: '🇫🇷', totalUsers: 3240, guardians: 45, captains: 8, commanders: 2, needsGuardians: 34, needsCaptains: 5 },
    { languageCode: 'pt', languageName: 'Português', flag: '🇧🇷', totalUsers: 4560, guardians: 67, captains: 12, commanders: 2, needsGuardians: 45, needsCaptains: 6 },
    { languageCode: 'de', languageName: 'Deutsch', flag: '🇩🇪', totalUsers: 2890, guardians: 34, captains: 6, commanders: 1, needsGuardians: 28, needsCaptains: 4 },
  ];

  useEffect(() => {
    setLanguageStats(mockLanguageStats);
  }, []);

  const getUserSobrietyDays = () => {
    if (!user?.sobrietyDate) return 0;
    const sobrietyDate = new Date(user.sobrietyDate);
    const currentDate = new Date();
    return Math.floor((currentDate.getTime() - sobrietyDate.getTime()) / (1000 * 60 * 60 * 24));
  };

  const getUserCurrentLevel = () => {
    const days = getUserSobrietyDays();
    if (days >= 1095) return 'board_member';
    if (days >= 730) return 'commander';
    if (days >= 365) return 'captain';
    if (days >= 90) return 'warrior';
    return 'newcomer';
  };

  const canApplyForRole = (role: LeadershipRole) => {
    const userDays = getUserSobrietyDays();
    const userLevel = getUserCurrentLevel();
    
    if (!role.isAvailable) return false;
    if (userDays < role.sobrietyDays) return false;
    
    // Additional logic for role-specific requirements
    if (role.id === 'captain' && userLevel === 'warrior') {
      // Would check if user has Guardian experience
      return true;
    }
    
    return userDays >= role.sobrietyDays;
  };

  const handleRolePress = (role: LeadershipRole) => {
    setSelectedRole(role);
    setShowRoleModal(true);
  };

  const handleApplyPress = () => {
    setShowRoleModal(false);
    setShowApplicationModal(true);
  };

  const handleSubmitApplication = () => {
    if (!applicationText.trim()) {
      Alert.alert('Required', 'Please explain why you want this leadership role.');
      return;
    }

    // Submit application logic here
    Alert.alert(
      'Application Submitted! 🎉',
      `Your ${selectedRole?.title} application has been submitted to the leadership team. You'll be notified once it's reviewed.`,
      [{ 
        text: 'Great!', 
        onPress: () => {
          setShowApplicationModal(false);
          setApplicationText('');
        }
      }]
    );
  };

  const renderRoleCard = (role: LeadershipRole) => {
    const userDays = getUserSobrietyDays();
    const canApply = canApplyForRole(role);
    const isCurrentLevel = getUserCurrentLevel() === role.id;
    const daysNeeded = Math.max(0, role.sobrietyDays - userDays);

    return (
      <TouchableOpacity
        key={role.id}
        style={[
          styles.roleCard,
          { borderLeftColor: role.color },
          isCurrentLevel && styles.currentRoleCard,
          !role.isAvailable && styles.unavailableCard
        ]}
        onPress={() => handleRolePress(role)}
      >
        <View style={styles.roleHeader}>
          <Text style={styles.roleIcon}>{role.icon}</Text>
          <View style={styles.roleInfo}>
            <Text style={[styles.roleTitle, isCurrentLevel && styles.currentRoleTitle]}>
              {role.title}
            </Text>
            <Text style={styles.roleTimeRequirement}>{role.timeRequirement}</Text>
            {isCurrentLevel && (
              <Text style={styles.currentRoleBadge}>CURRENT LEVEL</Text>
            )}
            {!role.isAvailable && (
              <Text style={styles.invitationOnlyBadge}>INVITATION ONLY</Text>
            )}
          </View>
        </View>

        <Text style={styles.roleDescription}>{role.description}</Text>

        <View style={styles.roleScope}>
          <View style={styles.scopeItem}>
            <Text style={styles.scopeLabel}>Focus:</Text>
            <Text style={styles.scopeValue}>{role.mentorshipFocus}</Text>
          </View>
          <View style={styles.scopeItem}>
            <Text style={styles.scopeLabel}>Scope:</Text>
            <Text style={styles.scopeValue}>{role.leadershipScope}</Text>
          </View>
        </View>

        {daysNeeded > 0 && (
          <View style={styles.progressContainer}>
            <Text style={styles.progressText}>
              {daysNeeded} days remaining to qualify
            </Text>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(100, (userDays / role.sobrietyDays) * 100)}%`,
                    backgroundColor: role.color
                  }
                ]}
              />
            </View>
          </View>
        )}

        {canApply && (
          <TouchableOpacity
            style={[styles.applyButton, { backgroundColor: role.color }]}
            onPress={(e) => {
              e.stopPropagation();
              setSelectedRole(role);
              handleApplyPress();
            }}
          >
            <Text style={styles.applyButtonText}>Apply for {role.title} Role</Text>
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    );
  };

  const renderLanguageCommunityStats = () => {
    return (
      <View style={styles.communityStatsCard}>
        <Text style={styles.communityStatsTitle}>🌍 Global Leadership Needs</Text>
        <Text style={styles.communityStatsSubtitle}>
          Help lead recovery communities in your language
        </Text>
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.languageStatsScroll}>
          {languageStats.map((lang) => (
            <TouchableOpacity
              key={lang.languageCode}
              style={[
                styles.languageStatCard,
                selectedLanguageCommunity === lang.languageCode && styles.selectedLanguageCard
              ]}
              onPress={() => setSelectedLanguageCommunity(lang.languageCode)}
            >
              <Text style={styles.languageFlag}>{lang.flag}</Text>
              <Text style={styles.languageStatName}>{lang.languageName}</Text>
              <Text style={styles.languageStatUsers}>{lang.totalUsers.toLocaleString()} users</Text>
              
              <View style={styles.leadershipNeeds}>
                <View style={styles.needItem}>
                  <Text style={styles.needNumber}>{lang.needsGuardians}</Text>
                  <Text style={styles.needLabel}>Guardians Needed</Text>
                </View>
                <View style={styles.needItem}>
                  <Text style={styles.needNumber}>{lang.needsCaptains}</Text>
                  <Text style={styles.needLabel}>Captains Needed</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  };

  const renderRoleModal = () => {
    if (!selectedRole) return null;

    return (
      <Modal visible={showRoleModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowRoleModal(false)}>
              <Text style={styles.modalCloseButton}>Close</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{selectedRole.icon} {selectedRole.title}</Text>
            <View style={styles.placeholder} />
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            <View style={[styles.modalRoleCard, { borderLeftColor: selectedRole.color }]}>
              <Text style={styles.modalDescription}>{selectedRole.description}</Text>
              <Text style={styles.modalTimeRequirement}>{selectedRole.timeRequirement}</Text>
            </View>

            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitle}>🎯 Key Responsibilities</Text>
              {selectedRole.keyResponsibilities.map((resp, index) => (
                <Text key={index} style={styles.modalListItem}>• {resp}</Text>
              ))}
            </View>

            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitle}>📋 Requirements</Text>
              {selectedRole.requirements.map((req, index) => (
                <Text key={index} style={styles.modalListItem}>• {req}</Text>
              ))}
            </View>

            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitle}>🎁 Career Benefits</Text>
              {selectedRole.careerBenefits.map((benefit, index) => (
                <Text key={index} style={styles.modalListItem}>• {benefit}</Text>
              ))}
            </View>

            {canApplyForRole(selectedRole) && (
              <TouchableOpacity
                style={[styles.modalApplyButton, { backgroundColor: selectedRole.color }]}
                onPress={handleApplyPress}
              >
                <Text style={styles.modalApplyButtonText}>Apply for {selectedRole.title} Role</Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>
      </Modal>
    );
  };

  const renderApplicationModal = () => {
    return (
      <Modal visible={showApplicationModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowApplicationModal(false)}>
              <Text style={styles.modalCloseButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Apply for {selectedRole?.title}</Text>
            <TouchableOpacity onPress={handleSubmitApplication}>
              <Text style={styles.modalSubmitButton}>Submit</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <Text style={styles.applicationDescription}>
              Tell us why you want to become a {selectedRole?.title} and how you plan to serve the recovery community.
            </Text>

            <TextInput
              style={styles.applicationInput}
              placeholder={`Why do you want to become a ${selectedRole?.title}? What experience and passion do you bring?`}
              value={applicationText}
              onChangeText={setApplicationText}
              multiline
              numberOfLines={8}
              textAlignVertical="top"
            />

            <View style={styles.applicationTips}>
              <Text style={styles.tipsTitle}>💡 Application Tips:</Text>
              <Text style={styles.tipItem}>• Share your recovery journey and growth</Text>
              <Text style={styles.tipItem}>• Describe your passion for helping others</Text>
              <Text style={styles.tipItem}>• Mention relevant experience or skills</Text>
              <Text style={styles.tipItem}>• Explain your time availability and commitment</Text>
            </View>
          </ScrollView>
        </View>
      </Modal>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🚀 Leadership Opportunities</Text>
        <Text style={styles.headerSubtitle}>
          Transform your recovery into a ministry career - help others while building your future
        </Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderLanguageCommunityStats()}

        <View style={styles.rolesSection}>
          <Text style={styles.rolesSectionTitle}>Leadership Roles Available</Text>
          <Text style={styles.rolesSectionSubtitle}>
            Each role builds on the previous, creating a clear path from personal recovery to professional ministry
          </Text>
          
          {leadershipRoles.map(renderRoleCard)}
        </View>

        <View style={styles.ministryPathCard}>
          <Text style={styles.pathTitle}>🌟 Your Ministry Career Path</Text>
          <Text style={styles.pathDescription}>
            GADA isn't just about recovery - it's about building a sustainable career in ministry. 
            Start as a Guardian helping individuals, grow to Captain leading communities, 
            advance to Commander developing programs, and potentially join our Board as a 
            full-time ministry professional with competitive salary and global impact.
          </Text>
        </View>
      </ScrollView>

      {renderRoleModal()}
      {renderApplicationModal()}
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
  content: {
    flex: 1,
  },
  communityStatsCard: {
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
  communityStatsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  communityStatsSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  languageStatsScroll: {
    marginHorizontal: -10,
  },
  languageStatCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 12,
    marginHorizontal: 6,
    minWidth: 140,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedLanguageCard: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E8',
  },
  languageFlag: {
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 8,
  },
  languageStatName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 4,
  },
  languageStatUsers: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginBottom: 12,
  },
  leadershipNeeds: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 8,
  },
  needItem: {
    alignItems: 'center',
    marginBottom: 6,
  },
  needNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF9800',
  },
  needLabel: {
    fontSize: 10,
    color: '#666',
  },
  rolesSection: {
    paddingHorizontal: 16,
  },
  rolesSectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  rolesSectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    lineHeight: 20,
  },
  roleCard: {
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
  currentRoleCard: {
    borderWidth: 2,
    borderColor: '#4CAF50',
    backgroundColor: '#F8FFF8',
  },
  unavailableCard: {
    opacity: 0.7,
  },
  roleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  roleIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  roleInfo: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  currentRoleTitle: {
    color: '#4CAF50',
  },
  roleTimeRequirement: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  currentRoleBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#4CAF50',
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  invitationOnlyBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#9C27B0',
    backgroundColor: '#F3E5F5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  roleDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 16,
  },
  roleScope: {
    marginBottom: 16,
  },
  scopeItem: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  scopeLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    width: 50,
  },
  scopeValue: {
    fontSize: 12,
    color: '#666',
    flex: 1,
  },
  progressContainer: {
    marginBottom: 12,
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
  applyButton: {
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  ministryPathCard: {
    backgroundColor: '#E3F2FD',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  pathTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 12,
  },
  pathDescription: {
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
  modalSubmitButton: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '600',
  },
  placeholder: {
    width: 60,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  modalRoleCard: {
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
  modalApplyButton: {
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  modalApplyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  applicationDescription: {
    fontSize: 16,
    color: '#333',
    lineHeight: 22,
    marginBottom: 20,
  },
  applicationInput: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    minHeight: 150,
    marginBottom: 20,
  },
  applicationTips: {
    backgroundColor: '#E8F5E8',
    borderRadius: 8,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 12,
  },
  tipItem: {
    fontSize: 14,
    color: '#2E7D32',
    marginBottom: 6,
  },
});

export default EnhancedLeadershipRoles;