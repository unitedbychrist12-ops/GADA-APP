import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Vibration,
} from 'react-native';
import { useSelector } from 'react-redux';
import Sound from 'react-native-sound';

import { colors, typography, spacing } from '@/styles/theme';
import { RootState } from '@/store';

interface Prayer {
  id: string;
  title: string;
  content: string;
  category: 'crisis' | 'daily' | 'protection' | 'gratitude';
}

const PRAYERS: Prayer[] = [
  {
    id: 'our_father',
    title: 'Our Father',
    content: `Our Father, who art in heaven,
hallowed be thy name.
Thy kingdom come,
thy will be done,
on earth as it is in heaven.
Give us this day our daily bread,
and forgive us our trespasses,
as we forgive those who trespass against us.
And lead us not into temptation,
but deliver us from evil.
For thine is the kingdom,
and the power, and the glory,
forever and ever. Amen.`,
    category: 'crisis',
  },
  {
    id: 'saint_michael',
    title: 'Saint Michael Prayer',
    content: `Saint Michael the Archangel,
defend us in battle.
Be our protection against the wickedness
and snares of the devil.
May God rebuke him, we humbly pray;
and do thou, O Prince of the heavenly host,
by the power of God,
thrust into hell Satan and all evil spirits
who prowl about the world seeking the ruin of souls.
Amen.`,
    category: 'protection',
  },
  {
    id: 'guardian_angel',
    title: 'Guardian Angel Prayer',
    content: `Angel of God, my guardian dear,
to whom God's love commits me here,
ever this day be at my side,
to light and guard, to rule and guide.
Amen.`,
    category: 'protection',
  },
  {
    id: 'angelus',
    title: 'The Angelus',
    content: `The Angel of the Lord declared unto Mary,
And she conceived of the Holy Spirit.
Hail Mary, full of grace...

Behold the handmaid of the Lord,
Be it done unto me according to thy word.
Hail Mary, full of grace...

And the Word was made flesh,
And dwelt among us.
Hail Mary, full of grace...

Pray for us, O holy Mother of God,
That we may be made worthy of the promises of Christ.

Let us pray: Pour forth, we beseech thee, O Lord,
thy grace into our hearts, that we to whom
the Incarnation of Christ thy Son was made known
by the message of an Angel, may by his Passion
and Cross be brought to the glory of his Resurrection.
Through the same Christ our Lord. Amen.`,
    category: 'daily',
  },
  {
    id: 'hail_mary',
    title: 'Hail Mary',
    content: `Hail Mary, full of grace,
the Lord is with thee.
Blessed art thou among women,
and blessed is the fruit of thy womb, Jesus.
Holy Mary, Mother of God,
pray for us sinners,
now and at the hour of our death.
Amen.`,
    category: 'daily',
  },
];

export const PrayerScreen: React.FC = () => {
  const [selectedPrayer, setSelectedPrayer] = useState<Prayer | null>(null);
  const [isRepeating, setIsRepeating] = useState(false);
  const [repeatCount, setRepeatCount] = useState(0);
  const [prayerSound, setPrayerSound] = useState<Sound | null>(null);

  const user = useSelector((state: RootState) => state.auth.user);

  useEffect(() => {
    // Initialize prayer bell sound
    const sound = new Sound('prayer_bell.mp3', Sound.MAIN_BUNDLE, (error) => {
      if (error) {
        console.log('Failed to load prayer bell sound', error);
      } else {
        setPrayerSound(sound);
      }
    });

    return () => {
      if (prayerSound) {
        prayerSound.release();
      }
    };
  }, []);

  const startPrayerSession = (prayer: Prayer) => {
    setSelectedPrayer(prayer);
    setIsRepeating(true);
    setRepeatCount(1);
    
    // Play prayer bell sound
    if (prayerSound) {
      prayerSound.play();
    }
    
    // Gentle vibration
    Vibration.vibrate([0, 200, 100, 200]);
    
    Alert.alert(
      'Prayer Session Started',
      `Starting ${prayer.title}. Repeat this prayer until your temptation passes. You can do this! 🙏`,
      [{ text: 'Begin', style: 'default' }]
    );
  };

  const repeatPrayer = () => {
    if (selectedPrayer) {
      setRepeatCount(prev => prev + 1);
      
      // Gentle vibration for each repetition
      Vibration.vibrate(100);
      
      // Play soft chime every 5 repetitions
      if (repeatCount % 5 === 0 && prayerSound) {
        prayerSound.play();
      }
    }
  };

  const endPrayerSession = () => {
    if (selectedPrayer && repeatCount > 0) {
      Alert.alert(
        'Prayer Session Complete',
        `You prayed ${selectedPrayer.title} ${repeatCount} times. May God's peace be with you. 🕊️`,
        [
          {
            text: 'Contact Mentor',
            onPress: () => {
              // Navigate to mentor contact
              Alert.alert('Feature Coming Soon', 'Mentor contact will be available in the next update.');
            },
          },
          { text: 'Finish', style: 'default' },
        ]
      );
    }
    
    setSelectedPrayer(null);
    setIsRepeating(false);
    setRepeatCount(0);
  };

  const getCrisisPrayers = () => PRAYERS.filter(p => p.category === 'crisis');
  const getDailyPrayers = () => PRAYERS.filter(p => p.category === 'daily');
  const getProtectionPrayers = () => PRAYERS.filter(p => p.category === 'protection');

  if (selectedPrayer && isRepeating) {
    return (
      <View style={styles.prayerSessionContainer}>
        <ScrollView contentContainerStyle={styles.prayerSessionContent}>
          <View style={styles.prayerHeader}>
            <Text style={styles.prayerTitle}>{selectedPrayer.title}</Text>
            <Text style={styles.repeatCounter}>Repetition #{repeatCount}</Text>
          </View>
          
          <View style={styles.prayerTextContainer}>
            <Text style={styles.prayerText}>{selectedPrayer.content}</Text>
          </View>
          
          <View style={styles.prayerActions}>
            <TouchableOpacity style={styles.repeatButton} onPress={repeatPrayer}>
              <Text style={styles.repeatButtonText}>Pray Again 🙏</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.endButton} onPress={endPrayerSession}>
              <Text style={styles.endButtonText}>End Session</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.encouragement}>
            <Text style={styles.encouragementText}>
              "The prayer of a righteous person is powerful and effective." - James 5:16
            </Text>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.screenTitle}>Prayer Center</Text>
        <Text style={styles.subtitle}>
          When temptation comes, pray until it passes. Prayer is powerful! 🙏
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🚨 Crisis Prayers</Text>
        <Text style={styles.sectionDescription}>
          Use these when facing strong cravings or temptation
        </Text>
        {getCrisisPrayers().map(prayer => (
          <TouchableOpacity
            key={prayer.id}
            style={[styles.prayerCard, styles.crisisCard]}
            onPress={() => startPrayerSession(prayer)}
          >
            <Text style={styles.prayerCardTitle}>{prayer.title}</Text>
            <Text style={styles.prayerCardPreview}>
              {prayer.content.substring(0, 50)}...
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🛡️ Protection Prayers</Text>
        <Text style={styles.sectionDescription}>
          For spiritual protection and strength
        </Text>
        {getProtectionPrayers().map(prayer => (
          <TouchableOpacity
            key={prayer.id}
            style={[styles.prayerCard, styles.protectionCard]}
            onPress={() => startPrayerSession(prayer)}
          >
            <Text style={styles.prayerCardTitle}>{prayer.title}</Text>
            <Text style={styles.prayerCardPreview}>
              {prayer.content.substring(0, 50)}...
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📿 Daily Prayers</Text>
        <Text style={styles.sectionDescription}>
          Traditional prayers for daily spiritual growth
        </Text>
        {getDailyPrayers().map(prayer => (
          <TouchableOpacity
            key={prayer.id}
            style={[styles.prayerCard, styles.dailyCard]}
            onPress={() => startPrayerSession(prayer)}
          >
            <Text style={styles.prayerCardTitle}>{prayer.title}</Text>
            <Text style={styles.prayerCardPreview}>
              {prayer.content.substring(0, 50)}...
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          "Pray without ceasing." - 1 Thessalonians 5:17
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.large,
    alignItems: 'center',
  },
  screenTitle: {
    ...typography.h1,
    color: colors.primary,
    marginBottom: spacing.small,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  section: {
    padding: spacing.large,
  },
  sectionTitle: {
    ...typography.h2,
    color: colors.primary,
    marginBottom: spacing.small,
  },
  sectionDescription: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.medium,
  },
  prayerCard: {
    backgroundColor: colors.surface,
    padding: spacing.medium,
    borderRadius: 8,
    marginBottom: spacing.medium,
    borderLeftWidth: 4,
  },
  crisisCard: {
    borderLeftColor: colors.error,
  },
  protectionCard: {
    borderLeftColor: colors.primary,
  },
  dailyCard: {
    borderLeftColor: colors.success,
  },
  prayerCardTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.small,
  },
  prayerCardPreview: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  prayerSessionContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  prayerSessionContent: {
    padding: spacing.large,
  },
  prayerHeader: {
    alignItems: 'center',
    marginBottom: spacing.large,
  },
  prayerTitle: {
    ...typography.h1,
    color: colors.primary,
    textAlign: 'center',
    marginBottom: spacing.small,
  },
  repeatCounter: {
    ...typography.h3,
    color: colors.success,
  },
  prayerTextContainer: {
    backgroundColor: colors.surface,
    padding: spacing.large,
    borderRadius: 12,
    marginBottom: spacing.large,
  },
  prayerText: {
    ...typography.body,
    color: colors.textPrimary,
    lineHeight: 24,
    textAlign: 'center',
    fontSize: 16,
  },
  prayerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.large,
  },
  repeatButton: {
    backgroundColor: colors.primary,
    padding: spacing.medium,
    borderRadius: 8,
    flex: 0.6,
    marginRight: spacing.small,
  },
  repeatButtonText: {
    ...typography.button,
    color: colors.white,
    textAlign: 'center',
  },
  endButton: {
    backgroundColor: colors.textSecondary,
    padding: spacing.medium,
    borderRadius: 8,
    flex: 0.35,
  },
  endButtonText: {
    ...typography.button,
    color: colors.white,
    textAlign: 'center',
  },
  encouragement: {
    backgroundColor: colors.success + '20',
    padding: spacing.medium,
    borderRadius: 8,
  },
  encouragementText: {
    ...typography.caption,
    color: colors.success,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  footer: {
    padding: spacing.large,
    alignItems: 'center',
  },
  footerText: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});