import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { languageAPI, Language, UserLanguagePreference } from '../../services/api/languageAPI';

interface LanguageSelectorProps {
  visible: boolean;
  onClose: () => void;
  onLanguageChange?: (language: Language) => void;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ 
  visible, 
  onClose, 
  onLanguageChange 
}) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [userPreferences, setUserPreferences] = useState<UserLanguagePreference | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (visible) {
      loadLanguages();
      if (user?.id) {
        loadUserPreferences();
      }
    }
  }, [visible, user?.id]);

  const loadLanguages = async () => {
    try {
      const availableLanguages = await languageAPI.getAvailableLanguages();
      setLanguages(availableLanguages);
    } catch (error) {
      console.error('Failed to load languages:', error);
      Alert.alert('Error', 'Failed to load available languages.');
    } finally {
      setLoading(false);
    }
  };

  const loadUserPreferences = async () => {
    try {
      const preferences = await languageAPI.getUserLanguagePreferences(user!.id);
      setUserPreferences(preferences);
    } catch (error) {
      console.error('Failed to load user language preferences:', error);
    }
  };

  const handleLanguageSelect = async (language: Language) => {
    if (!user?.id) return;

    try {
      await languageAPI.updateUserLanguagePreferences(user.id, {
        primaryLanguage: language.code,
        secondaryLanguages: userPreferences?.secondaryLanguages || [],
        autoTranslate: userPreferences?.autoTranslate || true,
        showOriginalText: userPreferences?.showOriginalText || false,
      });

      // Update local state
      setUserPreferences(prev => ({
        ...prev!,
        primaryLanguage: language.code,
      }));

      // Notify parent component
      if (onLanguageChange) {
        onLanguageChange(language);
      }

      Alert.alert(
        'Language Updated! 🌍',
        `Your primary language has been set to ${language.nativeName}. The app will now display content in this language when available.`,
        [{ text: 'Great!', onPress: onClose }]
      );
    } catch (error) {
      console.error('Failed to update language preference:', error);
      Alert.alert('Error', 'Failed to update language preference.');
    }
  };

  const handleSecondaryLanguageToggle = async (languageCode: string) => {
    if (!user?.id || !userPreferences) return;

    try {
      const currentSecondary = userPreferences.secondaryLanguages || [];
      const newSecondary = currentSecondary.includes(languageCode)
        ? currentSecondary.filter(code => code !== languageCode)
        : [...currentSecondary, languageCode];

      await languageAPI.updateUserLanguagePreferences(user.id, {
        ...userPreferences,
        secondaryLanguages: newSecondary,
      });

      setUserPreferences(prev => ({
        ...prev!,
        secondaryLanguages: newSecondary,
      }));
    } catch (error) {
      console.error('Failed to update secondary languages:', error);
      Alert.alert('Error', 'Failed to update secondary languages.');
    }
  };

  const filteredLanguages = languages.filter(lang =>
    lang.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lang.nativeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lang.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getLanguageStats = (languageCode: string) => {
    // Try to get real stats from loaded data, fallback to mock for demo
    const realStats = languages.find(lang => lang.code === languageCode)?.communityStats;
    if (realStats) {
      return {
        users: realStats.users,
        leaders: realStats.leaders + realStats.sponsors, // Combine for display
        sponsors: realStats.guardians || realStats.sponsors,
      };
    }

    // Fallback mock data for demo purposes
    const mockStats = {
      'en': { users: 15420, leaders: 89, sponsors: 234 },
      'es': { users: 8930, leaders: 45, sponsors: 123 },
      'fr': { users: 3240, leaders: 18, sponsors: 67 },
      'de': { users: 2890, leaders: 15, sponsors: 45 },
      'pt': { users: 4560, leaders: 23, sponsors: 78 },
      'it': { users: 1890, leaders: 12, sponsors: 34 },
      'ru': { users: 2340, leaders: 14, sponsors: 56 },
      'zh': { users: 6780, leaders: 34, sponsors: 89 },
      'ja': { users: 1560, leaders: 8, sponsors: 23 },
      'ar': { users: 980, leaders: 5, sponsors: 18 },
    };
    return mockStats[languageCode] || { users: 0, leaders: 0, sponsors: 0 };
  };

  const renderLanguageItem = (language: Language) => {
    const isSelected = userPreferences?.primaryLanguage === language.code;
    const isSecondary = userPreferences?.secondaryLanguages?.includes(language.code);
    const stats = getLanguageStats(language.code);

    return (
      <View key={language.code} style={styles.languageItem}>
        <TouchableOpacity
          style={[
            styles.languageButton,
            isSelected && styles.selectedLanguage
          ]}
          onPress={() => handleLanguageSelect(language)}
        >
          <View style={styles.languageHeader}>
            <Text style={styles.languageFlag}>{language.flag}</Text>
            <View style={styles.languageInfo}>
              <Text style={[
                styles.languageName,
                isSelected && styles.selectedLanguageText
              ]}>
                {language.nativeName}
              </Text>
              <Text style={[
                styles.languageEnglishName,
                isSelected && styles.selectedLanguageSubtext
              ]}>
                {language.name} ({language.code.toUpperCase()})
              </Text>
            </View>
            {isSelected && (
              <Text style={styles.selectedIcon}>✓</Text>
            )}
          </View>

          <View style={styles.languageStats}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.users.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Users</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.leaders}</Text>
              <Text style={styles.statLabel}>Leaders</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.sponsors}</Text>
              <Text style={styles.statLabel}>Sponsors</Text>
            </View>
          </View>

          {language.isRTL && (
            <Text style={styles.rtlIndicator}>RTL</Text>
          )}
        </TouchableOpacity>

        {!isSelected && (
          <TouchableOpacity
            style={[
              styles.secondaryButton,
              isSecondary && styles.secondaryButtonActive
            ]}
            onPress={() => handleSecondaryLanguageToggle(language.code)}
          >
            <Text style={[
              styles.secondaryButtonText,
              isSecondary && styles.secondaryButtonTextActive
            ]}>
              {isSecondary ? '✓ Secondary' : '+ Add as Secondary'}
            </Text>
          </TouchableOpacity>
        )}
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
          <Text style={styles.headerTitle}>Choose Language</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search languages..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>🌍 Global Recovery Community</Text>
          <Text style={styles.infoText}>
            Connect with recovery warriors worldwide! Each language community has its own leaders and sponsors who understand your culture and challenges.
          </Text>
        </View>

        <ScrollView style={styles.languageList} showsVerticalScrollIndicator={false}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading languages...</Text>
            </View>
          ) : (
            filteredLanguages.map(renderLanguageItem)
          )}
        </ScrollView>

        {userPreferences && (
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Primary: {languages.find(l => l.code === userPreferences.primaryLanguage)?.nativeName || 'Not set'}
            </Text>
            {userPreferences.secondaryLanguages && userPreferences.secondaryLanguages.length > 0 && (
              <Text style={styles.footerText}>
                Secondary: {userPreferences.secondaryLanguages.length} language{userPreferences.secondaryLanguages.length !== 1 ? 's' : ''}
              </Text>
            )}
          </View>
        )}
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
  searchContainer: {
    padding: 16,
    backgroundColor: '#fff',
  },
  searchInput: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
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
  languageList: {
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
  languageItem: {
    marginBottom: 12,
  },
  languageButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  selectedLanguage: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E8',
  },
  languageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  languageFlag: {
    fontSize: 32,
    marginRight: 12,
  },
  languageInfo: {
    flex: 1,
  },
  languageName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  selectedLanguageText: {
    color: '#2E7D32',
  },
  languageEnglishName: {
    fontSize: 14,
    color: '#666',
  },
  selectedLanguageSubtext: {
    color: '#4CAF50',
  },
  selectedIcon: {
    fontSize: 20,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  languageStats: {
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
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  rtlIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FF9800',
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  secondaryButton: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  secondaryButtonActive: {
    backgroundColor: '#E3F2FD',
    borderColor: '#2196F3',
  },
  secondaryButtonText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  secondaryButtonTextActive: {
    color: '#2196F3',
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
    marginBottom: 4,
  },
});

export default LanguageSelector;