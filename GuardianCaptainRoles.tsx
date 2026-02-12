import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  ScrollView,
  TextInput,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { userHierarchyAPI, UserHierarchy } from '../../services/api/userHierarchyAPI';

interface GuardianCaptainRolesProps {
  userId?: string;
}

const GuardianCaptainRoles: React.FC<GuardianCaptainRolesProps> = ({ userId }) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const targetUserId = userId || user?.id;
  
  const [hierarchy, setHierarchy] = useState<UserHierarchy | null>(null);
  const [showGuardianModal, setShowGuardianModal] = useState(false);
  const [showCaptainModal, setShowCaptainModal] = useState(false);
  const [guardianReason, setGuardianReason] = useState('');
  const [captainReason, setCaptainReason] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (targetUserId) {
      loadHierarchyStatus();
    }
  }, [targetUserId]);

  const loadHierarchyStatus = async () => {
    try {
      setLoading(true);
      const hierarchyData = await userHierarchyAPI.getUserHierarchyStatus(targetUserId!);
      setHierarchy(hierarchyData);
    } catch (error) {
      console.error('Failed to load hierarchy status:', error);
      Alert.alert('Error', 'Failed to load user status information.');
    } finally {
      setLoading(false);
    }
  };

  const handleGuardianRequest = async () => {
    if (!guardianReason.trim()) {
      Alert.alert('Required', 'Please explain why you want to become a Guardian.');
      return;
    }

    try {
      await userHierarchyAPI.requestGuardianRole(targetUserId!, guardianReason);
      Alert.alert(
        'Request Submitted! 🛡️',
        'Your Guardian role request has been submitted to the community leaders. You\'ll be notified once it\'s reviewed.',
        [{ text: 'Great!', onPress: () => setShowGuardianModal(false) }]
      );
      setGuardianReason('');
    } catch (error) {
      console.error('Failed to request guardian role:', error);
      Alert.alert('Error', 'Failed to submit Guardian role request.');
    }
  };

  const handleCaptainRequest = async () => {
    if (!captainReason.trim()) {
      Alert.alert('Required', 'Please explain why you want to become a Captain.');
      return;
    }

    try {
      await userHierarchyAPI.requestCaptainRole(targetUserId!, captainReason);
      Alert.alert(
        'Request Submitted! 👑',
        'Your Captain role request has been submitted to the board members. You\'ll be notified once it\'s reviewed.',
        [{ text: 'Excellent!', onPress: () => setShowCaptainModal(false) }]
      );
      setCaptainReason('');
    } catch (error) {
      console.error('Failed to request captain role:', error);
      Alert.alert('Error', 'Failed to submit Captain role request.');
    }
  };

  if (loading || !hierarchy) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading roles...</Text>
      </View>
    );
  }

  const canBecomeGuardian = hierarchy.canBecomeGuardian && hierarchy.currentType !== 'guardian';
  const canBecomeCaptain = hierarchy.canBecomeCaptain && hierarchy.currentType !== 'captain';

  if (!canBecomeGuardian && !canBecomeCaptain) {
    return null; // Don't show component if no roles are available
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>🌟 Special Roles Available</Text>
      <Text style={styles.sectionDescription}>
        Take on additional responsibilities to help others in their recovery journey.
      </Text>

      {/* Guardian Role */}
      {canBecomeGuardian && (
        <View style={styles.roleCard}>
          <View style={styles.roleHeader}>
            <Text style={styles.roleIcon}>🛡️</Text>
            <View style={styles.roleInfo}>
              <Text style={styles.roleTitle}>Guardian</Text>
              <Text style={styles.roleDescription}>
                Mentor and guide newcomers through one-on-one support
              </Text>
            </View>
          </View>
          
          <View style={styles.roleDetails}>
            <Text style={styles.roleDetailTitle}>As a Guardian, you will:</Text>
            <Text style={styles.roleDetailItem}>• Mentor 1-3 newcomers personally</Text>
            <Text style={styles.roleDetailItem}>• Provide daily check-in support</Text>
            <Text style={styles.roleDetailItem}>• Share your recovery experience</Text>
            <Text style={styles.roleDetailItem}>• Help during crisis situations</Text>
          </View>

          <TouchableOpacity
            style={styles.requestButton}
            onPress={() => setShowGuardianModal(true)}
          >
            <Text style={styles.requestButtonText}>Request Guardian Role</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Captain Role */}
      {canBecomeCaptain && (
        <View style={styles.roleCard}>
          <View style={styles.roleHeader}>
            <Text style={styles.roleIcon}>👑</Text>
            <View style={styles.roleInfo}>
              <Text style={styles.roleTitle}>Captain</Text>
              <Text style={styles.roleDescription}>
                Lead community meetings and moderate discussions
              </Text>
            </View>
          </View>
          
          <View style={styles.roleDetails}>
            <Text style={styles.roleDetailTitle}>As a Captain, you will:</Text>
            <Text style={styles.roleDetailItem}>• Host virtual recovery meetings</Text>
            <Text style={styles.roleDetailItem}>• Moderate community discussions</Text>
            <Text style={styles.roleDetailItem}>• Organize community events</Text>
            <Text style={styles.roleDetailItem}>• Support multiple Guardians</Text>
          </View>

          <TouchableOpacity
            style={[styles.requestButton, styles.captainButton]}
            onPress={() => setShowCaptainModal(true)}
          >
            <Text style={styles.requestButtonText}>Request Captain Role</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Guardian Request Modal */}
      <Modal
        visible={showGuardianModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowGuardianModal(false)}>
              <Text style={styles.modalCancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>🛡️ Guardian Request</Text>
            <TouchableOpacity onPress={handleGuardianRequest}>
              <Text style={styles.modalSubmitButton}>Submit</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <Text style={styles.modalDescription}>
              Tell us why you want to become a Guardian and how you plan to support newcomers in their recovery journey.
            </Text>

            <TextInput
              style={styles.reasonInput}
              placeholder="Why do you want to become a Guardian? How will you help others?"
              value={guardianReason}
              onChangeText={setGuardianReason}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />

            <View style={styles.requirementsCard}>
              <Text style={styles.requirementsTitle}>Guardian Requirements:</Text>
              <Text style={styles.requirementItem}>✓ Warrior status (90+ days sober)</Text>
              <Text style={styles.requirementItem}>✓ Consistent daily check-ins</Text>
              <Text style={styles.requirementItem}>✓ Active community participation</Text>
              <Text style={styles.requirementItem}>✓ Commitment to help others</Text>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Captain Request Modal */}
      <Modal
        visible={showCaptainModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowCaptainModal(false)}>
              <Text style={styles.modalCancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>👑 Captain Request</Text>
            <TouchableOpacity onPress={handleCaptainRequest}>
              <Text style={styles.modalSubmitButton}>Submit</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <Text style={styles.modalDescription}>
              Tell us about your leadership experience and how you plan to serve the recovery community as a Captain.
            </Text>

            <TextInput
              style={styles.reasonInput}
              placeholder="Why do you want to become a Captain? What leadership experience do you have?"
              value={captainReason}
              onChangeText={setCaptainReason}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />

            <View style={styles.requirementsCard}>
              <Text style={styles.requirementsTitle}>Captain Requirements:</Text>
              <Text style={styles.requirementItem}>✓ Captain status (1+ year sober)</Text>
              <Text style={styles.requirementItem}>✓ Guardian experience preferred</Text>
              <Text style={styles.requirementItem}>✓ Strong community leadership</Text>
              <Text style={styles.requirementItem}>✓ Ability to host meetings</Text>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  sectionDescription: {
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
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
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
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  roleDescription: {
    fontSize: 14,
    color: '#666',
  },
  roleDetails: {
    marginBottom: 16,
  },
  roleDetailTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  roleDetailItem: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
    paddingLeft: 8,
  },
  requestButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  captainButton: {
    backgroundColor: '#FF9800',
  },
  requestButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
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
  modalCancelButton: {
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
  modalContent: {
    flex: 1,
    padding: 20,
  },
  modalDescription: {
    fontSize: 16,
    color: '#333',
    lineHeight: 22,
    marginBottom: 20,
  },
  reasonInput: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    minHeight: 120,
    marginBottom: 20,
  },
  requirementsCard: {
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  requirementsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 12,
  },
  requirementItem: {
    fontSize: 14,
    color: '#1976D2',
    marginBottom: 6,
  },
});

export default GuardianCaptainRoles;