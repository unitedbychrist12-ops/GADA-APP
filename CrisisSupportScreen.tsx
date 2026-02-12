import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
  Animated,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { crisisAPI, CrisisEvent } from '../../services/api/crisisAPI';

interface CrisisSupportScreenProps {
  triggerType?: 'sos_button' | 'high_craving' | 'keyword_detection' | 'manual';
  severity?: 'low' | 'medium' | 'high' | 'critical';
}

const CrisisSupportScreen: React.FC<CrisisSupportScreenProps> = ({ 
  triggerType = 'manual',
  severity = 'medium'
}) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [crisisEvent, setCrisisEvent] = useState<CrisisEvent | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Animation values
  const pulseAnim = new Animated.Value(1);
  const fadeAnim = new Animated.Value(0);

  useEffect(() => {
    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();

    // Pulse animation for SOS button
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();

    return () => pulseAnimation.stop();
  }, []);

  const handleSOSPress = async () => {
    if (!user?.id) return;

    Alert.alert(
      'Emergency Support',
      'This will immediately notify your support network and crisis responders. Are you in immediate danger?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Yes, Get Help Now', 
          style: 'destructive',
          onPress: triggerCrisisAlert
        }
      ]
    );
  };

  const triggerCrisisAlert = async () => {
    try {
      setLoading(true);
      const event = await crisisAPI.triggerCrisisAlert(user!.id, 'sos_button', 'critical');
      setCrisisEvent(event);
      
      Alert.alert(
        'Help is On the Way',
        'Your support network has been notified. A crisis responder will contact you shortly.',
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Failed to trigger crisis alert:', error);
      Alert.alert('Error', 'Failed to send crisis alert. Please call emergency services directly.');
    } finally {
      setLoading(false);
    }
  };

  const handleCallHotline = (number: string, name: string) => {
    Alert.alert(
      `Call ${name}?`,
      `This will call ${number}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Call Now', 
          onPress: () => Linking.openURL(`tel:${number}`)
        }
      ]
    );
  };

  const handleCopingStrategy = (strategy: string) => {
    // Navigate to specific coping strategy or show detailed instructions
    console.log('Show coping strategy:', strategy);
  };

  const renderEmergencyContacts = () => (
    <Animated.View style={[styles.section, { opacity: fadeAnim }]}>
      <Text style={styles.sectionTitle}>🚨 Emergency Contacts</Text>
      
      <TouchableOpacity
        style={styles.emergencyButton}
        onPress={() => handleCallHotline('911', 'Emergency Services')}
      >
        <Text style={styles.emergencyButtonText}>🚑 Call 911 - Emergency Services</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.hotlineButton}
        onPress={() => handleCallHotline('988', 'Suicide & Crisis Lifeline')}
      >
        <Text style={styles.hotlineButtonText}>☎️ 988 - Suicide & Crisis Lifeline</Text>
        <Text style={styles.hotlineSubtext}>24/7 free and confidential support</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.hotlineButton}
        onPress={() => handleCallHotline('1-800-662-4357', 'SAMHSA National Helpline')}
      >
        <Text style={styles.hotlineButtonText}>📞 1-800-662-HELP (4357)</Text>
        <Text style={styles.hotlineSubtext}>SAMHSA National Helpline</Text>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderSOSButton = () => (
    <Animated.View 
      style={[
        styles.sosContainer,
        { 
          opacity: fadeAnim,
          transform: [{ scale: pulseAnim }]
        }
      ]}
    >
      <TouchableOpacity
        style={styles.sosButton}
        onPress={handleSOSPress}
        disabled={loading}
      >
        <Text style={styles.sosButtonText}>
          {loading ? 'SENDING...' : 'SOS'}
        </Text>
        <Text style={styles.sosButtonSubtext}>
          Emergency Help
        </Text>
      </TouchableOpacity>
      <Text style={styles.sosDescription}>
        Tap for immediate crisis support and to notify your network
      </Text>
    </Animated.View>
  );

  const renderCopingStrategies = () => (
    <Animated.View style={[styles.section, { opacity: fadeAnim }]}>
      <Text style={styles.sectionTitle}>🛡️ Immediate Coping Strategies</Text>
      
      <View style={styles.strategiesGrid}>
        <TouchableOpacity
          style={styles.strategyCard}
          onPress={() => handleCopingStrategy('breathing')}
        >
          <Text style={styles.strategyIcon}>🫁</Text>
          <Text style={styles.strategyTitle}>Deep Breathing</Text>
          <Text style={styles.strategyDescription}>4-7-8 breathing technique</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.strategyCard}
          onPress={() => handleCopingStrategy('grounding')}
        >
          <Text style={styles.strategyIcon}>🌍</Text>
          <Text style={styles.strategyTitle}>5-4-3-2-1 Grounding</Text>
          <Text style={styles.strategyDescription}>Focus on your senses</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.strategyCard}
          onPress={() => handleCopingStrategy('movement')}
        >
          <Text style={styles.strategyIcon}>🚶</Text>
          <Text style={styles.strategyTitle}>Movement</Text>
          <Text style={styles.strategyDescription}>Walk, stretch, or exercise</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.strategyCard}
          onPress={() => handleCopingStrategy('distraction')}
        >
          <Text style={styles.strategyIcon}>🎯</Text>
          <Text style={styles.strategyTitle}>Healthy Distraction</Text>
          <Text style={styles.strategyDescription}>Redirect your focus</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.strategyCard}
          onPress={() => handleCopingStrategy('support')}
        >
          <Text style={styles.strategyIcon}>👥</Text>
          <Text style={styles.strategyTitle}>Reach Out</Text>
          <Text style={styles.strategyDescription}>Call a friend or sponsor</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.strategyCard}
          onPress={() => handleCopingStrategy('mindfulness')}
        >
          <Text style={styles.strategyIcon}>🧘</Text>
          <Text style={styles.strategyTitle}>Mindfulness</Text>
          <Text style={styles.strategyDescription}>Present moment awareness</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );

  const renderSafetyPlan = () => (
    <Animated.View style={[styles.section, { opacity: fadeAnim }]}>
      <Text style={styles.sectionTitle}>📋 Your Safety Plan</Text>
      
      <View style={styles.safetyPlanCard}>
        <Text style={styles.safetyPlanTitle}>Remember:</Text>
        <Text style={styles.safetyPlanItem}>• This feeling is temporary</Text>
        <Text style={styles.safetyPlanItem}>• You have overcome challenges before</Text>
        <Text style={styles.safetyPlanItem}>• Your recovery matters</Text>
        <Text style={styles.safetyPlanItem}>• Help is always available</Text>
        <Text style={styles.safetyPlanItem}>• You are not alone</Text>
      </View>

      <TouchableOpacity style={styles.safetyPlanButton}>
        <Text style={styles.safetyPlanButtonText}>📝 View My Personal Safety Plan</Text>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <Text style={styles.headerTitle}>Crisis Support</Text>
        <Text style={styles.headerSubtitle}>
          You're not alone. Help is available 24/7.
        </Text>
      </Animated.View>

      {renderSOSButton()}
      {renderEmergencyContacts()}
      {renderCopingStrategies()}
      {renderSafetyPlan()}

      <View style={styles.bottomPadding} />
    </ScrollView>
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
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  sosContainer: {
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#fff',
    marginVertical: 16,
  },
  sosButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F44336',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#F44336',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    marginBottom: 16,
  },
  sosButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  sosButtonSubtext: {
    fontSize: 12,
    color: '#fff',
    marginTop: 4,
  },
  sosDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    maxWidth: 250,
  },
  section: {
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
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  emergencyButton: {
    backgroundColor: '#F44336',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  emergencyButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  hotlineButton: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  hotlineButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  hotlineSubtext: {
    color: '#E3F2FD',
    fontSize: 12,
  },
  strategiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  strategyCard: {
    width: '48%',
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  strategyIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  strategyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
    textAlign: 'center',
  },
  strategyDescription: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  safetyPlanCard: {
    backgroundColor: '#E8F5E8',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  safetyPlanTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 12,
  },
  safetyPlanItem: {
    fontSize: 14,
    color: '#2E7D32',
    marginBottom: 6,
    lineHeight: 20,
  },
  safetyPlanButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  safetyPlanButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 32,
  },
});

export default CrisisSupportScreen;