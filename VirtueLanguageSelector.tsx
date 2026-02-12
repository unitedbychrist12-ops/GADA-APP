import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';

export type SupportedLanguage = 'english' | 'latin' | 'spanish' | 'french' | 'italian';

interface LanguageOption {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  flag: string;
}

const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'english', name: 'English', nativeName: 'English', flag: '🇺🇸' },
  { code: 'latin', name: 'Latin', nativeName: 'Latina', flag: '⛪' },
  { code: 'spanish', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'french', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'italian', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹' },
];

interface VirtueLanguageSelectorProps {
  selectedLanguages: SupportedLanguage[];
  onLanguagesChange: (languages: SupportedLanguage[]) => void;
}

const VirtueLanguageSelector: React.FC<VirtueLanguageSelectorProps> = ({
  selectedLanguages,
  onLanguagesChange,
}) => {
  const [modalVisible, setModalVisible] = useState(false);

  const toggleLanguage = (language: SupportedLanguage) => {
    if (selectedLanguages.includes(language)) {
      // Remove language (but keep at least English)
      if (selectedLanguages.length > 1 || language !== 'english') {
        onLanguagesChange(selectedLanguages.filter(lang => lang !== language));
      }
    } else {
      // Add language
      onLanguagesChange([...selectedLanguages, language]);
    }
  };

  const getDisplayText = () => {
    if (selectedLanguages.length === 1) {
      const lang = SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguages[0]);
      return `${lang?.flag} ${lang?.name}`;
    }
    return `🌐 ${selectedLanguages.length} Languages`;
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.selector}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.selectorText}>{getDisplayText()}</Text>
        <Text style={styles.chevron}>▼</Text>
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Languages</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.languageList}>
              {SUPPORTED_LANGUAGES.map((language) => {
                const isSelected = selectedLanguages.includes(language.code);
                const isEnglish = language.code === 'english';
                const isOnlyEnglish = selectedLanguages.length === 1 && isSelected && isEnglish;

                return (
                  <TouchableOpacity
                    key={language.code}
                    style={[
                      styles.languageOption,
                      isSelected && styles.selectedLanguageOption,
                      isOnlyEnglish && styles.disabledLanguageOption,
                    ]}
                    onPress={() => toggleLanguage(language.code)}
                    disabled={isOnlyEnglish}
                  >
                    <View style={styles.languageInfo}>
                      <Text style={styles.languageFlag}>{language.flag}</Text>
                      <View style={styles.languageNames}>
                        <Text style={[
                          styles.languageName,
                          isSelected && styles.selectedLanguageName,
                        ]}>
                          {language.name}
                        </Text>
                        <Text style={[
                          styles.languageNative,
                          isSelected && styles.selectedLanguageNative,
                        ]}>
                          {language.nativeName}
                        </Text>
                      </View>
                    </View>
                    <View style={[
                      styles.checkbox,
                      isSelected && styles.checkedBox,
                    ]}>
                      {isSelected && <Text style={styles.checkmark}>✓</Text>}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.modalFooter}>
              <Text style={styles.footerNote}>
                English is required and cannot be removed. Select additional languages to see virtue names in multiple languages.
              </Text>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#E8F5E8',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  selectorText: {
    fontSize: 14,
    color: '#2E7D32',
    fontWeight: '600',
  },
  chevron: {
    fontSize: 12,
    color: '#2E7D32',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    width: '90%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: '#666',
  },
  languageList: {
    maxHeight: 300,
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  selectedLanguageOption: {
    backgroundColor: '#E8F5E8',
  },
  disabledLanguageOption: {
    opacity: 0.5,
  },
  languageInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  languageFlag: {
    fontSize: 24,
    marginRight: 12,
  },
  languageNames: {
    flex: 1,
  },
  languageName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  selectedLanguageName: {
    color: '#2E7D32',
  },
  languageNative: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  selectedLanguageNative: {
    color: '#4CAF50',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkedBox: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  modalFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  footerNote: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    lineHeight: 16,
  },
});

export default VirtueLanguageSelector;