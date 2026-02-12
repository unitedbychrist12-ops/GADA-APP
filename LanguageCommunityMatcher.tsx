import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { languageAPI, LanguageCommunityStats } from '../../services/api/languageAPI';
import { userHierarchyAPI } from '../../services/api/userHierarchyAPI';

interface LanguageCommunityMatcherProps {
  visible: boolean;
  onClose: () => void;
  onCommunityJoined?: (languageCode: string) => void;
}

const LanguageCommunityMatcher: React.FC<LanguageCommunityMatcherProps> = ({
  visible,
  onClose,
  onCommunityJoined,
}) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [communityStats, setCommunityStats] = useState<LanguageCommunityStats[]>([]);
  const [availableGuardians, setAvailableGuardians] = useState<Record<string, any[]>>({});
  const [availableCaptains, setAvailableCaptains] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      loadCommunityData();
    }
  }, [visible]);

  const loadCommunityData = async () => {
    try {
      setLoading(true);
      const stats = await languageAPI.getAllLanguageCommunityStats();
      setCommunityStats(stats.filter(stat => stat.totalUsers > 0));

      // Load available mentors for each language
      const guardiansPromises = stats.map(async (stat) => {
        try {
          const guardians = await userHierarchyAPI.getAvailableGuardians(stat.languageCode);
          return { languageCode: stat.languageCode, guardians };
        } catch (error) {
          return { languageCode: stat.languageCode, guardians: [] };
        }
      });

      const captainsPromises = stats.map(async (stat) => {
        try {
          const captains = await userHierarchyAPI.getAvailableCaptains(stat.languageCode);
          return { languageCode: stat.languageCode, captains };
        } catch (error) {
          return { languageCode: stat.languageCode, captains: [] };
        }
      });

      const [guardiansResults, captainsResults] = await Promise.all([
        Promise.all(guardiansPromises),
        Promise.all(captainsPromises),
      ]);

      const guardiansMap: Record<string, any[]> = {};
      const captainsMap: Record<string, any[]> = {};

      guardiansResults.forEach(result => {
        guardiansMap[result.languageCode] = result.guardians;
      });

      captainsResults.forEach(result => {
        captainsMap[result.languageCode] = result.captains;
      });

      setAvailableGuardians(guardiansMap);
      setAvailableCaptains(captainsMap);
    } catch (error) {
      console.error('Failed to load community data:', error);
      Alert.alert('Error', 'Failed to load community information.');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinCommunity = async (languageCode: string) => {
    if (!user?.id) return;

    try {
      await languageAPI.joinLanguageCommunity(user.id, languageCode);
      
      Alert.alert(
        'Welcome to the Community! 🌍',
        `You've successfully joined the ${getLanguageName(languageCode)} recovery community. You'll now see content and connect with members who speak your language.`,
        [
          {
            text: 'Great!',
            onPress: () => {
              if (onCommunityJoined) {
                onCommunityJoined(languageCode);
              }
              onClose();
            }
          }
        ]
      );
    } catch (error) {
      console.error('Failed to join community:', error);
      Alert.alert('Error', 'Failed to join language community.');
    }
  };

  const getLanguageName = (code: string): string => {
    const languageNames: Record<string, string> = {
      'en': 'English',
      'es': 'Spanish',
      'fr': 'French',
      'de': 'German',
      'pt': 'Portuguese',
      'it': 'Italian',
      'ru': 'Russian',
      'zh': 'Chinese',
      'ja': 'Japanese',
      'ar': 'Arabic',
      'hi': 'Hindi',
      'ko': 'Korean',
    };
    return languageNames[code] || code.toUpperCase();
  };

  const getLanguageFlag = (code: string): string => {
    const flags: Record<string, string> = {
      'en': '🇺🇸',
      'es': '🇪🇸',
      'fr': '🇫🇷',
      'de': '🇩🇪',
      'pt': '🇵🇹',
      'it': '🇮🇹',
      'ru': '🇷🇺',
      'zh': '🇨🇳',
      'ja': '🇯🇵',
      'ar': '🇸🇦',
      'hi': '🇮🇳',
      'ko': '🇰🇷',
    };
    return flags[code] || '🌍';
  };

  const renderCommunityCard = (stats: LanguageCommunityStats) => {
    const guardians = availableGuardians[stats.languageCode] || [];
    const captains = availableCaptains[stats.languageCode] || [];
    const hasSupport = guardians.length > 0 || captains.length > 0;

    return (
      <View key={stats.languageCode} style={styles.communityCard}>
        <View style={styles.communityHeader}>
          <Text style={styles.communityFlag}>{getLanguageFlag(stats.languageCode)}</Text>
          <View style={styles.communityInfo}>
            <Text style={styles.communityName}>
              {getLanguageName(stats.languageCode)} Community
            </Text>
            <Text style={styles.communityStats}>
              {stats.totalUsers.toLocaleString()} members • {stats.activeUsers} active this week
            </Text>
          </View>
        </View>

        <View style={styles.communityDetails}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.guardians}</Text>
              <Text style={styles.statLabel}>Guardians</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.captains}</Text>
              <Text style={styles.statLabel}>Captains</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{Math.floor(stats.averageSobrietyDays)}</Text>
              <Text style={styles.statLabel}>Avg Days</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.recentMilestones}</Text>
              <Text style={styles.statLabel}>Recent Wins</Text>
            </View>
          </View>

          {hasSupport && (
            <View style={styles.supportInfo}>
              <Text style={styles.supportTitle}>Available Support:</Text>
              {guardians.length > 0 && (
                <Text style={styles.supportText}>
                  🛡️ {guardians.length} Guardian{guardians.length !== 1 ? 's' : ''} ready to mentor
                </Text>
              )}
              {captains.length > 0 && (
                <Text style={styles.supportText}>
                  👑 {captains.length} Captain{captains.length !== 1 ? 's' : ''} hosting meetings
                </Text>
              )}
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.joinButton,
              !hasSupport && styles.joinButtonDisabled
            ]}
            onPress={() => handleJoinCommunity(stats.languageCode)}
            disabled={!hasSupport}
          >
            <Text style={[
              styles.joinButtonText,
              !hasSupport && styles.joinButtonTextDisabled
            ]}>
              {hasSupport ? 'Join Community' : 'No Support Available'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.cancelButton}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Language Communities</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>🌍 Find Your Recovery Family</Text>
          <Text style={styles.infoText}>
            Connect with recovery warriors who speak your language and understand your culture. Each community has dedicated Guardians and Captains ready to support your journey.
          </Text>
        </View>

        <ScrollView style={styles.communitiesList} showsVerticalScrollIndicator={false}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading communities...</Text>
            </View>
          ) : (
            communityStats
              .sort((a, b) => b.totalUsers - a.totalUsers)
              .map(renderCommunityCard)
          )}
        </ScrollView>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            💡 Tip: You can join multiple language communities to connect with diverse recovery experiences.
          </Text>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  cancelButton: {
    fontSize: 16,
    color: '#666',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  placeholder: {
    width: 60,
  },
  infoCard: {
    backgroundColor: '#E3F2FD',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#1976D2',
    lineHeight: 20,
  },
  communitiesList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  communityCard: {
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
  communityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  communityFlag: {
    fontSize: 32,
    marginRight: 12,
  },
  communityInfo: {
    flex: 1,
  },
  communityName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  communityStats: {
    fontSize: 14,
    color: '#666',
  },
  communityDetails: {
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  supportInfo: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  supportTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  supportText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
  joinButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  joinButtonDisabled: {
    backgroundColor: '#E0E0E0',
  },
  joinButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  joinButtonTextDisabled: {
    color: '#999',
  },
  footer: {
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  footerText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    lineHeight: 16,
  },
});

export default LanguageCommunityMatcher;