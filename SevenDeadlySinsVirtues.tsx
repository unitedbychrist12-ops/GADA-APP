import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import VirtueLanguageSelector, { SupportedLanguage } from './VirtueLanguageSelector';

interface VirtueViceTranslations {
  english: string;
  latin: string;
  spanish: string;
  french: string;
  italian: string;
}

interface VirtueViceData {
  sin: {
    names: VirtueViceTranslations;
    description: string;
    recoveryApplication: string;
  };
  virtue: {
    names: VirtueViceTranslations;
    description: string;
    recoveryApplication: string;
  };
  icon: string;
  color: string;
}

const SEVEN_DEADLY_SINS_VIRTUES: VirtueViceData[] = [
  {
    sin: {
      names: {
        english: 'Pride',
        latin: 'Superbia',
        spanish: 'Soberbia',
        french: 'Orgueil',
        italian: 'Superbia'
      },
      description: 'Excessive self-esteem, seeing oneself as superior to others',
      recoveryApplication: 'Prevents admitting powerlessness and seeking help from others'
    },
    virtue: {
      names: {
        english: 'Humility',
        latin: 'Humilitas',
        spanish: 'Humildad',
        french: 'Humilité',
        italian: 'Umiltà'
      },
      description: 'Recognizing one\'s true self and strengths, accepting help from others',
      recoveryApplication: 'Essential for admitting addiction and accepting support from sponsors and community'
    },
    icon: '👑',
    color: '#9C27B0'
  },
  {
    sin: {
      names: {
        english: 'Greed',
        latin: 'Avaritia',
        spanish: 'Avaricia',
        french: 'Avarice',
        italian: 'Avarizia'
      },
      description: 'Intense desire for wealth, material possessions, or more substances',
      recoveryApplication: 'Drives compulsive behaviors and prevents contentment with recovery progress'
    },
    virtue: {
      names: {
        english: 'Charity/Generosity',
        latin: 'Caritas',
        spanish: 'Caridad',
        french: 'Charité',
        italian: 'Carità'
      },
      description: 'Giving freely and being generous with time, resources, and support',
      recoveryApplication: 'Service to others in recovery, sponsorship, and community support'
    },
    icon: '💰',
    color: '#FF9800'
  },
  {
    sin: {
      names: {
        english: 'Lust',
        latin: 'Luxuria',
        spanish: 'Lujuria',
        french: 'Luxure',
        italian: 'Lussuria'
      },
      description: 'Uncontrolled sexual desire or passion, seeking instant gratification',
      recoveryApplication: 'Can lead to risky behaviors and substitute addictions during recovery'
    },
    virtue: {
      names: {
        english: 'Chastity',
        latin: 'Castitas',
        spanish: 'Castidad',
        french: 'Chasteté',
        italian: 'Castità'
      },
      description: 'Self-control and moderation in desires, appropriate boundaries',
      recoveryApplication: 'Healthy relationships, appropriate boundaries, and self-control in all areas'
    },
    icon: '💋',
    color: '#E91E63'
  },
  {
    sin: {
      names: {
        english: 'Envy',
        latin: 'Invidia',
        spanish: 'Envidia',
        french: 'Envie',
        italian: 'Invidia'
      },
      description: 'Jealousy or resentment of others\' good fortune, progress, or sobriety',
      recoveryApplication: 'Resentment toward others\' recovery success can trigger relapse'
    },
    virtue: {
      names: {
        english: 'Kindness',
        latin: 'Humanitas',
        spanish: 'Bondad',
        french: 'Bienveillance',
        italian: 'Gentilezza'
      },
      description: 'Compassion and empathy, celebrating others\' success',
      recoveryApplication: 'Supporting others\' recovery milestones and building community bonds'
    },
    icon: '😠',
    color: '#4CAF50'
  },
  {
    sin: {
      names: {
        english: 'Gluttony',
        latin: 'Gula',
        spanish: 'Gula',
        french: 'Gourmandise',
        italian: 'Gola'
      },
      description: 'Overconsumption of substances, food, entertainment, or any excess',
      recoveryApplication: 'The core addiction behavior - inability to moderate consumption'
    },
    virtue: {
      names: {
        english: 'Temperance',
        latin: 'Temperantia',
        spanish: 'Templanza',
        french: 'Tempérance',
        italian: 'Temperanza'
      },
      description: 'Moderation and self-control in all areas of life',
      recoveryApplication: 'The fundamental recovery virtue - learning moderation and healthy limits'
    },
    icon: '🍷',
    color: '#FF5722'
  },
  {
    sin: {
      names: {
        english: 'Wrath',
        latin: 'Ira',
        spanish: 'Ira',
        french: 'Colère',
        italian: 'Ira'
      },
      description: 'Uncontrollable anger and rage, often triggered by recovery stress',
      recoveryApplication: 'Anger can trigger relapse and damage recovery relationships'
    },
    virtue: {
      names: {
        english: 'Patience',
        latin: 'Patientia',
        spanish: 'Paciencia',
        french: 'Patience',
        italian: 'Pazienza'
      },
      description: 'Calmness and endurance through difficult recovery moments',
      recoveryApplication: 'Essential for long-term recovery - patience with the process and setbacks'
    },
    icon: '😡',
    color: '#F44336'
  },
  {
    sin: {
      names: {
        english: 'Sloth',
        latin: 'Acedia',
        spanish: 'Pereza',
        french: 'Paresse',
        italian: 'Accidia'
      },
      description: 'Spiritual or physical laziness, neglecting recovery duties and growth',
      recoveryApplication: 'Avoiding meetings, skipping check-ins, neglecting spiritual practices'
    },
    virtue: {
      names: {
        english: 'Diligence',
        latin: 'Diligentia',
        spanish: 'Diligencia',
        french: 'Diligence',
        italian: 'Diligenza'
      },
      description: 'Hard work and consistent effort in recovery and spiritual growth',
      recoveryApplication: 'Daily commitment to recovery work, meetings, and spiritual practices'
    },
    icon: '😴',
    color: '#607D8B'
  }
];

const SevenDeadlySinsVirtues: React.FC = () => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [selectedLanguages, setSelectedLanguages] = useState<SupportedLanguage[]>(['english']);

  const toggleExpanded = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  const getTranslatedNames = (names: VirtueViceTranslations): string => {
    return selectedLanguages
      .map(lang => names[lang])
      .filter(Boolean)
      .join(' • ');
  };

  const renderVirtueViceCard = (data: VirtueViceData, index: number) => {
    const isExpanded = expandedIndex === index;

    return (
      <View key={index} style={styles.card}>
        <TouchableOpacity
          style={[styles.cardHeader, { borderLeftColor: data.color }]}
          onPress={() => toggleExpanded(index)}
        >
          <View style={styles.headerContent}>
            <Text style={styles.icon}>{data.icon}</Text>
            <View style={styles.titleContainer}>
              <Text style={styles.sinTitle}>
                {getTranslatedNames(data.sin.names)} vs {getTranslatedNames(data.virtue.names)}
              </Text>
              {selectedLanguages.length > 1 && (
                <View style={styles.languageContainer}>
                  <Text style={styles.languageText}>
                    {selectedLanguages.map(lang => `${lang}: ${data.sin.names[lang]} vs ${data.virtue.names[lang]}`).join(' • ')}
                  </Text>
                </View>
              )}
            </View>
            <Text style={[styles.expandIcon, { transform: [{ rotate: isExpanded ? '180deg' : '0deg' }] }]}>
              ▼
            </Text>
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.expandedContent}>
            {/* Sin Section */}
            <View style={[styles.section, styles.sinSection]}>
              <Text style={styles.sectionTitle}>❌ The Sin: {getTranslatedNames(data.sin.names)}</Text>
              <Text style={styles.description}>{data.sin.description}</Text>
              <Text style={styles.recoveryLabel}>Recovery Challenge:</Text>
              <Text style={styles.recoveryText}>{data.sin.recoveryApplication}</Text>
            </View>

            {/* Virtue Section */}
            <View style={[styles.section, styles.virtueSection]}>
              <Text style={styles.sectionTitle}>✅ The Virtue: {getTranslatedNames(data.virtue.names)}</Text>
              <Text style={styles.description}>{data.virtue.description}</Text>
              <Text style={styles.recoveryLabel}>Recovery Application:</Text>
              <Text style={styles.recoveryText}>{data.virtue.recoveryApplication}</Text>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              <TouchableOpacity style={[styles.actionButton, styles.practiceButton]}>
                <Text style={styles.actionButtonText}>Practice {data.virtue.names.english}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionButton, styles.trackButton]}>
                <Text style={styles.actionButtonText}>Track Progress</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.mainTitle}>Seven Deadly Sins vs Seven Heavenly Virtues</Text>
        <Text style={styles.subtitle}>
          Transform destructive patterns into spiritual growth through virtue development
        </Text>
        
        <VirtueLanguageSelector
          selectedLanguages={selectedLanguages}
          onLanguagesChange={setSelectedLanguages}
        />
      </View>

      <View style={styles.framework}>
        <Text style={styles.frameworkTitle}>🎯 The Recovery Framework</Text>
        <Text style={styles.frameworkText}>
          The Seven Deadly Sins represent destructive habits that fuel addiction, while the Seven Heavenly Virtues 
          are the positive traits that counteract them. Each virtue directly opposes a specific sin, creating a 
          clear path from vice to virtue in your recovery journey.
        </Text>
        <Text style={styles.frameworkSubtext}>
          💡 <Text style={styles.bold}>The Dynamic Relationship:</Text> The sins are destructive habits that lead to spiritual and physical harm, 
          while the virtues are cultivated habits that lead to spiritual growth and recovery. Overcoming sin requires 
          conscious effort, community support, and divine grace.
        </Text>
      </View>

      <View style={styles.cardContainer}>
        {SEVEN_DEADLY_SINS_VIRTUES.map((data, index) => renderVirtueViceCard(data, index))}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerTitle}>🙏 Your Recovery Journey</Text>
        <Text style={styles.footerText}>
          Each day in recovery is an opportunity to choose virtue over vice. Use this framework to identify 
          which sins you struggle with most, then focus on developing the corresponding virtues. The GADA 
          community is here to support you in this transformation.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F8F0', // Slightly green-tinted background for GADA app distinction
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  mainTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1B5E20', // Darker green for better contrast
    textAlign: 'center',
    marginBottom: 8,
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  subtitle: {
    fontSize: 16,
    color: '#2E7D32', // Darker green for better readability
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 16,
    textShadowColor: '#000',
    textShadowOffset: { width: 0.5, height: 0.5 },
    textShadowRadius: 1,
  },
  framework: {
    backgroundColor: '#E3F2FD', // Light blue background
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#1976D2', // Blue accent
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  frameworkTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0D47A1', // Dark blue
    marginBottom: 8,
    textShadowColor: '#000',
    textShadowOffset: { width: 0.5, height: 0.5 },
    textShadowRadius: 1,
  },
  frameworkText: {
    fontSize: 14,
    color: '#1565C0', // Medium blue
    lineHeight: 20,
    marginBottom: 12,
  },
  frameworkSubtext: {
    fontSize: 14,
    color: '#1976D2', // Blue
    lineHeight: 20,
  },
  bold: {
    fontWeight: 'bold',
    color: '#0D47A1', // Dark blue
    textShadowColor: '#000',
    textShadowOffset: { width: 0.5, height: 0.5 },
    textShadowRadius: 1,
  },
  cardContainer: {
    paddingHorizontal: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  cardHeader: {
    padding: 16,
    borderLeftWidth: 4,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    backgroundColor: '#F8F9FA',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 24,
    marginRight: 12,
  },
  titleContainer: {
    flex: 1,
  },
  sinTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1B5E20', // Darker green
    textShadowColor: '#000',
    textShadowOffset: { width: 0.5, height: 0.5 },
    textShadowRadius: 1,
  },
  languageContainer: {
    marginTop: 4,
  },
  languageText: {
    fontSize: 12,
    color: '#424242', // Darker gray
    fontStyle: 'italic',
  },
  expandIcon: {
    fontSize: 16,
    color: '#2E7D32', // Darker green
    marginLeft: 8,
  },
  expandedContent: {
    padding: 16,
    paddingTop: 0,
  },
  section: {
    marginBottom: 16,
    padding: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  sinSection: {
    backgroundColor: '#FFCDD2', // Light red for vices
    borderLeftWidth: 3,
    borderLeftColor: '#B71C1C', // Dark red
  },
  virtueSection: {
    backgroundColor: '#FFF9C4', // Light yellow for virtues
    borderLeftWidth: 3,
    borderLeftColor: '#F57F17', // Yellow
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    textShadowColor: '#000',
    textShadowOffset: { width: 0.5, height: 0.5 },
    textShadowRadius: 1,
  },
  description: {
    fontSize: 14,
    color: '#212121', // Darker text for better readability
    marginBottom: 8,
    lineHeight: 20,
  },
  recoveryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1B5E20', // Darker green
    marginBottom: 4,
    textShadowColor: '#000',
    textShadowOffset: { width: 0.5, height: 0.5 },
    textShadowRadius: 1,
  },
  recoveryText: {
    fontSize: 14,
    color: '#2E7D32', // Darker green for better contrast
    lineHeight: 18,
    fontStyle: 'italic',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  practiceButton: {
    backgroundColor: '#388E3C', // Darker green
  },
  trackButton: {
    backgroundColor: '#1976D2', // Blue
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    textShadowColor: '#000',
    textShadowOffset: { width: 0.5, height: 0.5 },
    textShadowRadius: 1,
  },
  footer: {
    backgroundColor: '#E8F5E8', // Light green background
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2E7D32', // Green accent
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  footerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1B5E20', // Darker green
    marginBottom: 8,
    textShadowColor: '#000',
    textShadowOffset: { width: 0.5, height: 0.5 },
    textShadowRadius: 1,
  },
  footerText: {
    fontSize: 14,
    color: '#2E7D32', // Darker green for better contrast
    lineHeight: 20,
  },
});

export default SevenDeadlySinsVirtues;