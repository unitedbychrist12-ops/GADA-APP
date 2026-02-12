import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { userHierarchyAPI, UserHierarchy, UserPermissions } from '../../services/api/userHierarchyAPI';

interface UserHierarchyStatusProps {
  userId?: string;
  showPermissions?: boolean;
}

const UserHierarchyStatus: React.FC<UserHierarchyStatusProps> = ({ 
  userId, 
  showPermissions = true 
}) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const targetUserId = userId || user?.id;
  
  const [hierarchy, setHierarchy] = useState<UserHierarchy | null>(null);
  const [permissions, setPermissions] = useState<UserPermissions | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPromotionModal, setShowPromotionModal] = useState(false);

  useEffect(() => {
    if (targetUserId) {
      loadHierarchyStatus();
    }
  }, [targetUserId]);

  const loadHierarchyStatus = async () => {
    try {
      setLoading(true);
      const [hierarchyData, permissionsData] = await Promise.all([
        userHierarchyAPI.getUserHierarchyStatus(targetUserId!),
        showPermissions ? userHierarchyAPI.getUserPermissions(targetUserId!) : Promise.resolve(null)
      ]);
      
      setHierarchy(hierarchyData);
      setPermissions(permissionsData);
    } catch (error) {
      console.error('Failed to load hierarchy status:', error);
      Alert.alert('Error', 'Failed to load user status information.');
    } finally {
      setLoading(false);
    }
  };

  const handlePromotionCheck = async () => {
    if (!targetUserId) return;

    try {
      const result = await userHierarchyAPI.checkAndPromoteUser(targetUserId);
      
      if (result?.promoted) {
        Alert.alert(
          'Congratulations! 🎉',
          `You have been promoted from ${result.previousType} to ${result.newUserType}!`,
          [
            {
              text: 'Amazing!',
              onPress: () => {
                loadHierarchyStatus(); // Refresh status
                if (result.achievementAwarded) {
                  // Show achievement notification
                  setTimeout(() => {
                    Alert.alert(
                      'Achievement Unlocked! 🏆',
                      `${result.achievementAwarded!.title}\n\n${result.achievementAwarded!.description}`
                    );
                  }, 1000);
                }
              }
            }
          ]
        );
      } else {
        Alert.alert(
          'Keep Going! 💪',
          hierarchy?.daysUntilPromotion 
            ? `You need ${hierarchy.daysUntilPromotion} more days to reach the next level.`
            : 'You\'re at the highest level available!'
        );
      }
    } catch (error) {
      console.error('Failed to check promotion:', error);
      Alert.alert('Error', 'Failed to check promotion status.');
    }
  };

  const getUserTypeInfo = (userType: string) => {
    switch (userType) {
      case 'newcomer':
        return {
          icon: '🌱',
          title: 'Newcomer',
          description: 'Starting your recovery journey',
          color: '#4CAF50',
          nextLevel: 'Warrior (90 days)',
        };
      case 'warrior':
        return {
          icon: '⚔️',
          title: 'Recovery Warrior',
          description: '90+ days of sobriety, can become a Guardian',
          color: '#2196F3',
          nextLevel: 'Captain (1 year)',
        };
      case 'captain':
        return {
          icon: '👑',
          title: 'Community Captain',
          description: '1+ year of sobriety, can lead meetings and mentor others',
          color: '#FF9800',
          nextLevel: 'Board Member (by invitation)',
        };
      case 'board_member':
        return {
          icon: '⭐',
          title: 'Board Member',
          description: 'Community leadership and administration',
          color: '#9C27B0',
          nextLevel: null,
        };
      default:
        return {
          icon: '👤',
          title: 'User',
          description: 'Community member',
          color: '#666',
          nextLevel: null,
        };
    }
  };

  const renderPermissionBadge = (permission: string, hasPermission: boolean) => (
    <View
      key={permission}
      style={[
        styles.permissionBadge,
        { backgroundColor: hasPermission ? '#E8F5E8' : '#F5F5F5' }
      ]}
    >
      <Text
        style={[
          styles.permissionText,
          { color: hasPermission ? '#4CAF50' : '#999' }
        ]}
      >
        {hasPermission ? '✓' : '✗'} {permission}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading status...</Text>
      </View>
    );
  }

  if (!hierarchy) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Unable to load user status</Text>
      </View>
    );
  }

  const typeInfo = getUserTypeInfo(hierarchy.currentType);

  return (
    <View style={styles.container}>
      {/* Current Status */}
      <View style={[styles.statusCard, { borderLeftColor: typeInfo.color }]}>
        <View style={styles.statusHeader}>
          <Text style={styles.statusIcon}>{typeInfo.icon}</Text>
          <View style={styles.statusInfo}>
            <Text style={styles.statusTitle}>{typeInfo.title}</Text>
            <Text style={styles.statusDescription}>{typeInfo.description}</Text>
          </View>
        </View>

        {/* Promotion Progress */}
        {hierarchy.eligibleForPromotion ? (
          <TouchableOpacity
            style={styles.promotionButton}
            onPress={handlePromotionCheck}
          >
            <Text style={styles.promotionButtonText}>
              🎉 Check for Promotion!
            </Text>
          </TouchableOpacity>
        ) : hierarchy.daysUntilPromotion && typeInfo.nextLevel ? (
          <View style={styles.progressContainer}>
            <Text style={styles.progressTitle}>Next Level: {typeInfo.nextLevel}</Text>
            <Text style={styles.progressText}>
              {hierarchy.daysUntilPromotion} days remaining
            </Text>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.max(10, 100 - (hierarchy.daysUntilPromotion / (hierarchy.currentType === 'newcomer' ? 90 : 365)) * 100)}%`
                  }
                ]}
              />
            </View>
          </View>
        ) : (
          typeInfo.nextLevel && (
            <Text style={styles.maxLevelText}>
              Next: {typeInfo.nextLevel}
            </Text>
          )
        )}
      </View>

      {/* Permissions */}
      {showPermissions && permissions && (
        <View style={styles.permissionsContainer}>
          <Text style={styles.permissionsTitle}>Permissions & Abilities</Text>
          <View style={styles.permissionsGrid}>
            {renderPermissionBadge('Mentor Others', permissions.canMentor)}
            {renderPermissionBadge('Moderate Community', permissions.canModerate)}
            {renderPermissionBadge('Crisis Support', permissions.canAccessCrisisSupport)}
            {renderPermissionBadge('Host Meetings', permissions.canHostMeetings)}
            {renderPermissionBadge('View Analytics', permissions.canViewAnalytics)}
            {renderPermissionBadge('Manage Users', permissions.canManageUsers)}
            {permissions.canBecomeGuardian && renderPermissionBadge('Can Be Guardian', permissions.canBecomeGuardian)}
            {permissions.canBecomeCaptain && renderPermissionBadge('Can Be Captain', permissions.canBecomeCaptain)}
          </View>
        </View>
      )}

      {/* Promotion History Button */}
      <TouchableOpacity
        style={styles.historyButton}
        onPress={() => setShowPromotionModal(true)}
      >
        <Text style={styles.historyButtonText}>📈 View Promotion History</Text>
      </TouchableOpacity>

      {/* Promotion History Modal */}
      <Modal
        visible={showPromotionModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Promotion History</Text>
            <TouchableOpacity onPress={() => setShowPromotionModal(false)}>
              <Text style={styles.modalCloseButton}>Done</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.modalContent}>
            <Text style={styles.comingSoonText}>
              Promotion history feature coming soon! 🚀
            </Text>
          </View>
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
  errorContainer: {
    padding: 20,
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#F44336',
  },
  statusCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 16,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  statusInfo: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  statusDescription: {
    fontSize: 14,
    color: '#666',
  },
  promotionButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  promotionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  progressContainer: {
    marginTop: 8,
  },
  progressTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 3,
  },
  maxLevelText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  permissionsContainer: {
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
  permissionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  permissionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  permissionBadge: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 8,
  },
  permissionText: {
    fontSize: 12,
    fontWeight: '500',
  },
  historyButton: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  historyButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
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
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  modalCloseButton: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  comingSoonText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});

export default UserHierarchyStatus;