import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  Animated,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

interface RoleOption {
  id: string;
  title: string;
  icon: string;
  description: string;
  detailedDescription: string;
  strengths: string[];
  idealFor: string[];
  responsibilities: string[];
  color: string;
}

interface CompleteRoleSelectorProps {
  userLevel: 'warrior' | 'captain';
  currentRole?: string;
  onRoleSelect: (roleId: string) => void;
}

const CompleteRoleSelector: React.FC<CompleteRoleSelectorProps> = ({
  userLevel,
  currentRole,
  onRoleSelect,
}) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [selectedRole, setSelectedRole] = useState<RoleOption | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const fadeAnim = new Animated.Value(0);

  // ALL MENTORSHIP ROLES FOR WARRIORS (90+ days)
  const mentorshipRoles: RoleOption[] = [
    {
      id: 'guardian',
      title: 'Guardian',
      icon: '🛡️',
      description: 'Someone who protects and guides',
      detailedDescription: 'Guardians are the protective shields of the recovery community. They create safe spaces for newcomers to heal and grow, always ready to defend against relapse triggers and negative influences.',
      strengths: ['Protective instinct', 'Crisis response', 'Emotional stability', 'Boundary setting'],
      idealFor: ['People who are naturally protective', 'Those with strong crisis management skills', 'Users who want to create safe spaces', 'Members with steady, calming presence'],
      responsibilities: [
        'Protect newcomers from relapse triggers',
        'Create safe emotional spaces for healing',
        'Respond immediately to crisis situations',
        'Shield mentees from negative influences',
        'Maintain strong boundaries and structure'
      ],
      color: '#4CAF50',
    },
    {
      id: 'guide',
      title: 'Guide',
      icon: '🧭',
      description: 'Someone who shows the way',
      detailedDescription: 'Guides are the navigators of recovery, helping newcomers find their path through the complex journey of sobriety. They provide direction when the way forward seems unclear.',
      strengths: ['Navigation skills', 'Path-finding', 'Direction-giving', 'Map-reading life'],
      idealFor: ['Natural problem-solvers', 'Those who love giving directions', 'People with clear recovery paths', 'Members who see the big picture'],
      responsibilities: [
        'Show newcomers the path forward',
        'Help navigate recovery challenges',
        'Provide clear direction and next steps',
        'Map out personalized recovery journeys',
        'Point toward resources and solutions'
      ],
      color: '#2196F3',
    },
    {
      id: 'mentor',
      title: 'Mentor',
      icon: '🎯',
      description: 'Classic but powerful',
      detailedDescription: 'Mentors are the wise teachers of recovery, sharing knowledge and experience to help newcomers develop their own recovery skills. They focus on skill-building and personal development.',
      strengths: ['Teaching ability', 'Wisdom sharing', 'Skill development', 'Experience transfer'],
      idealFor: ['Natural teachers and trainers', 'Those who love sharing knowledge', 'People with diverse recovery experience', 'Members who enjoy skill-building'],
      responsibilities: [
        'Teach recovery skills and techniques',
        'Share wisdom from personal experience',
        'Develop newcomers\' coping abilities',
        'Provide structured learning experiences',
        'Focus on long-term skill development'
      ],
      color: '#FF9800',
    },
    {
      id: 'champion',
      title: 'Champion',
      icon: '🏆',
      description: 'Someone who fights for you',
      detailedDescription: 'Champions are the fierce advocates of recovery, fighting alongside newcomers against addiction and for their success. They bring energy, motivation, and unwavering support.',
      strengths: ['Advocacy skills', 'Fighting spirit', 'Motivational energy', 'Unwavering support'],
      idealFor: ['Natural advocates and fighters', 'High-energy motivators', 'People who never give up', 'Members with competitive spirits'],
      responsibilities: [
        'Fight for newcomers\' recovery success',
        'Advocate for their needs and rights',
        'Provide high-energy motivation',
        'Challenge newcomers to reach their potential',
        'Celebrate every victory, big and small'
      ],
      color: '#E91E63',
    },
    {
      id: 'ally',
      title: 'Ally',
      icon: '🤝',
      description: 'Someone who stands with you',
      detailedDescription: 'Allies are the steadfast companions of recovery, walking alongside newcomers as equals in the journey. They provide solidarity, understanding, and peer-to-peer support.',
      strengths: ['Solidarity building', 'Peer connection', 'Equal partnership', 'Mutual support'],
      idealFor: ['People who prefer peer relationships', 'Those who value equality', 'Members who like collaborative approaches', 'Users who build strong friendships'],
      responsibilities: [
        'Stand alongside newcomers as equals',
        'Provide peer-to-peer support',
        'Build solidarity and mutual understanding',
        'Share the journey as a companion',
        'Offer friendship and partnership'
      ],
      color: '#9C27B0',
    },
  ];

  // ALL LEADERSHIP ROLES FOR CAPTAINS (1+ year)
  const leadershipRoles: RoleOption[] = [
    {
      id: 'warrior',
      title: 'Warrior',
      icon: '⚔️',
      description: 'Battle-tested recovery fighter',
      detailedDescription: 'Warriors lead through strength and battle experience, having fought and won against addiction. They inspire others through their courage and resilience in the face of challenges.',
      strengths: ['Battle experience', 'Courage under fire', 'Resilience', 'Strength in adversity'],
      idealFor: ['Those with tough recovery stories', 'People who overcame major challenges', 'Natural fighters and survivors', 'Members who inspire through strength'],
      responsibilities: [
        'Lead through personal strength and courage',
        'Share battle-tested recovery strategies',
        'Inspire others through resilience',
        'Face community challenges head-on',
        'Train other Warriors for battle'
      ],
      color: '#F44336',
    },
    {
      id: 'captain',
      title: 'Captain',
      icon: '👑',
      description: 'Leads the ship through storms',
      detailedDescription: 'Captains are the steady leaders who guide their community ship through the storms of recovery. They make decisions, set direction, and ensure everyone reaches safe harbor.',
      strengths: ['Decision-making', 'Storm navigation', 'Team leadership', 'Strategic thinking'],
      idealFor: ['Natural decision-makers', 'Those who stay calm in crisis', 'People with leadership experience', 'Members who think strategically'],
      responsibilities: [
        'Guide the community through challenges',
        'Make important leadership decisions',
        'Set direction and maintain course',
        'Ensure community safety and progress',
        'Coordinate team efforts and resources'
      ],
      color: '#FF9800',
    },
    {
      id: 'commander',
      title: 'Commander',
      icon: '🎖️',
      description: 'Military-style leadership',
      detailedDescription: 'Commanders bring military precision and discipline to recovery leadership. They excel at organization, structure, and getting things done efficiently and effectively.',
      strengths: ['Military precision', 'Organizational skills', 'Discipline', 'Efficiency'],
      idealFor: ['Military veterans', 'Highly organized people', 'Those who value structure', 'Members who excel at execution'],
      responsibilities: [
        'Organize community operations efficiently',
        'Maintain discipline and structure',
        'Execute plans with military precision',
        'Train others in organizational skills',
        'Ensure mission completion and success'
      ],
      color: '#795548',
    },
    {
      id: 'beacon',
      title: 'Beacon',
      icon: '🔥',
      description: 'Light that guides others',
      detailedDescription: 'Beacons are the inspiring lights of the recovery community, shining brightly to guide others home to sobriety. They lead through inspiration, hope, and positive energy.',
      strengths: ['Inspirational presence', 'Hope-giving', 'Positive energy', 'Light in darkness'],
      idealFor: ['Naturally inspiring people', 'Those who radiate positivity', 'People who give hope to others', 'Members with bright, uplifting spirits'],
      responsibilities: [
        'Shine as an example of recovery success',
        'Inspire hope in struggling members',
        'Provide positive energy and motivation',
        'Guide others toward the light of sobriety',
        'Be a constant source of encouragement'
      ],
      color: '#FF5722',
    },
    {
      id: 'pathfinder',
      title: 'Pathfinder',
      icon: '🗺️',
      description: 'Blazes trails for others',
      detailedDescription: 'Pathfinders are the innovative pioneers who explore new territories in recovery and blaze trails for others to follow. They create new programs, methods, and opportunities.',
      strengths: ['Innovation', 'Pioneering spirit', 'Trail-blazing', 'Creative problem-solving'],
      idealFor: ['Natural innovators', 'Creative problem-solvers', 'People who love exploring new ideas', 'Members who think outside the box'],
      responsibilities: [
        'Explore new recovery methods and programs',
        'Blaze trails for community innovation',
        'Create new opportunities and pathways',
        'Pioneer solutions to complex challenges',
        'Lead the community into new territories'
      ],
      color: '#607D8B',
    },
  ];

  const availableRoles = userLevel === 'warrior' ? mentorshipRoles : leadershipRoles;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleRolePress = (role: RoleOption) => {
    setSelectedRole(role);
    setShowModal(true);
  };

  const handleSelectRole = () => {
    if (!selectedRole) return;
    setShowModal(false);
    setShowConfirmModal(true);
  };

  const handleConfirmSelection = () => {
    if (!selectedRole) return;
    
    Alert.alert(
      `${selectedRole.icon} ${selectedRole.title} Selected!`,
      `You've chosen to be a ${selectedRole.title}! This role fits your style and will help you make the biggest impact in the recovery community.`,
      [
        {
          text: 'Perfect!',
          onPress: () => {
            onRoleSelect(selectedRole.id);
            setShowConfirmModal(false);
          }
        }
      ]
    );
  };

  const renderRoleCard = (role: RoleOption) => {
    const isSelected = currentRole === role.id;

    return (
      <TouchableOpacity
        key={role.id}
        style={[
          styles.roleCard,
          { borderLeftColor: role.color },
          isSelected && styles.selectedRoleCard
        ]}
        onPress={() => handleRolePress(role)}
      >
        <View style={styles.roleHeader}>
          <Text style={styles.roleIcon}>{role.icon}</Text>
          <View style={styles.roleInfo}>
            <Text style={[styles.roleTitle, isSelected && styles.selectedRoleTitle]}>
              {role.title}
            </Text>
            <Text style={styles.roleDescription}>{role.description}</Text>
            {isSelected && (
              <Text style={styles.selectedBadge}>✓ YOUR ROLE</Text>
            )}
          </View>
        </View>

        <View style={styles.roleStrengths}>
          <Text style={styles.strengthsTitle}>Key Strengths:</Text>
          <View style={styles.strengthsList}>
            {role.strengths.slice(0, 2).map((strength, index) => (
              <Text key={index} style={styles.strengthItem}>• {strength}</Text>
            ))}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderRoleModal = () => {
    if (!selectedRole) return null;

    return (
      <Modal visible={showModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowModal(false)}>
              <Text style={styles.modalCloseButton}>Close</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{selectedRole.icon} {selectedRole.title}</Text>
            <TouchableOpacity onPress={handleSelectRole}>
              <Text style={[styles.modalSelectButton, { color: selectedRole.color }]}>
                Select
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            <View style={[styles.modalRoleCard, { borderLeftColor: selectedRole.color }]}>
              <Text style={styles.modalDescription}>{selectedRole.detailedDescription}</Text>
            </View>

            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitle}>💪 Your Strengths</Text>
              {selectedRole.strengths.map((strength, index) => (
                <Text key={index} style={styles.modalListItem}>• {strength}</Text>
              ))}
            </View>

            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitle}>🎯 Ideal For</Text>
              {selectedRole.idealFor.map((ideal, index) => (
                <Text key={index} style={styles.modalListItem}>• {ideal}</Text>
              ))}
            </View>

            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitle}>📋 Your Responsibilities</Text>
              {selectedRole.responsibilities.map((responsibility, index) => (
                <Text key={index} style={styles.modalListItem}>• {responsibility}</Text>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.modalSelectRoleButton, { backgroundColor: selectedRole.color }]}
              onPress={handleSelectRole}
            >
              <Text style={styles.modalSelectRoleButtonText}>
                Choose {selectedRole.title} Role
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    );
  };

  const renderConfirmModal = () => {
    if (!selectedRole) return null;

    return (
      <Modal visible={showConfirmModal} animationType="fade" transparent>
        <View style={styles.confirmModalOverlay}>
          <View style={styles.confirmModalContainer}>
            <Text style={styles.confirmModalIcon}>{selectedRole.icon}</Text>
            <Text style={styles.confirmModalTitle}>
              Become a {selectedRole.title}?
            </Text>
            <Text style={styles.confirmModalDescription}>
              {selectedRole.description}
            </Text>
            <Text style={styles.confirmModalDetails}>
              This role matches your strengths and will help you make the biggest impact 
              in the recovery community. You can always change your role later.
            </Text>

            <View style={styles.confirmModalButtons}>
              <TouchableOpacity
                style={styles.confirmModalCancelButton}
                onPress={() => setShowConfirmModal(false)}
              >
                <Text style={styles.confirmModalCancelText}>Not Yet</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmModalConfirmButton, { backgroundColor: selectedRole.color }]}
                onPress={handleConfirmSelection}
              >
                <Text style={styles.confirmModalConfirmText}>Yes, I'm a {selectedRole.title}!</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            {userLevel === 'warrior' ? '🛡️ Choose Your Mentorship Style' : '👑 Choose Your Leadership Style'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {userLevel === 'warrior' 
              ? 'How do you want to help newcomers in their recovery journey?'
              : 'What kind of leader do you want to be for your community?'
            }
          </Text>
        </View>

        <ScrollView style={styles.rolesList} showsVerticalScrollIndicator={false}>
          {availableRoles.map(renderRoleCard)}
        </ScrollView>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            💡 Choose the role that feels most natural to you. You can always change it later as you grow!
          </Text>
        </View>
      </Animated.View>

      {renderRoleModal()}
      {renderConfirmModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    flex: 1,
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
  rolesList: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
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
  selectedRoleCard: {
    borderWidth: 2,
    borderColor: '#4CAF50',
    backgroundColor: '#F8FFF8',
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
  selectedRoleTitle: {
    color: '#4CAF50',
  },
  roleDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  selectedBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#4CAF50',
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  roleStrengths: {
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 12,
  },
  strengthsTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  strengthsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  strengthItem: {
    fontSize: 12,
    color: '#666',
    marginRight: 16,
    marginBottom: 2,
  },
  footer: {
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  footerText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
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
  modalSelectButton: {
    fontSize: 16,
    fontWeight: '600',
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
  modalSelectRoleButton: {
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  modalSelectRoleButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  confirmModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  confirmModalContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    maxWidth: 320,
    width: '100%',
  },
  confirmModalIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  confirmModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  confirmModalDescription: {
    fontSize: 16,
    color: '#666',
    marginBottom: 12,
    textAlign: 'center',
  },
  confirmModalDetails: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 24,
  },
  confirmModalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  confirmModalCancelButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  confirmModalCancelText: {
    fontSize: 16,
    color: '#666',
  },
  confirmModalConfirmButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  confirmModalConfirmText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
});

export default CompleteRoleSelector;