import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Animated,
  Dimensions,
} from 'react-native';
import { useSelector } from 'react-redux';
import Slider from '@react-native-community/slider';
import { RootState } from '../../store';
import { progressAPI, CheckInRequest } from '../../services/api/progressAPI';

const { width: screenWidth } = Dimensions.get('window');

const DailyCheckInScreen: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [moodLevel, setMoodLevel] = useState(5);
  const [cravingLevel, setCravingLevel] = useState(1);
  const [gratitudeEntry, setGratitudeEntry] = useState('');
  const [dailyGoal, setDailyGoal] = useState('');
  const [triggerAwareness, setTriggerAwareness] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasCheckedInToday, setHasCheckedInToday] = useState(false);
  
  // Animation values
  const fadeAnim = new Animated.Value(0);
  const slideAnim = new Animated.Value(50);

  useEffect(() => {
    // Animate screen entrance
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    // Check if user has already checked in today
    checkTodayCheckIn();
  }, []);

  const checkTodayCheckIn = async () => {
    if (!user?.id) return;

    try {
      const history = await progressAPI.getCheckInHistory(user.id, 1);
      const today = new Date().toDateString();
      
      if (history.length > 0) {
        const lastCheckIn = new Date(history[0].checkInDate).toDateString();
        setHasCheckedInToday(lastCheckIn === today);
      }
    } catch (error) {
      console.error('Failed to check today\'s check-in:', error);
    }
  };

  const getMoodEmoji = (mood: number) => {
    if (mood <= 2) return '😢';
    if (mood <= 4) return '😕';
    if (mood <= 6) return '😐';
    if (mood <= 8) return '🙂';
    return '😊';
  };

  const getCravingColor = (craving: number) => {
    if (craving <= 3) return '#4CAF50';
    if (craving <= 6) return '#FF9800';
    return '#F44336';
  };

  const getMoodColor = (mood: number) => {
    if (mood <= 3) return '#F44336';
    if (mood <= 6) return '#FF9800';
    return '#4CAF50';
  };

  const validateInputs = (): string | null => {
    if (gratitudeEntry.trim().length < 10) {
      return 'Please write at least 10 characters for your gratitude entry.';
    }
    if (dailyGoal.trim().length < 5) {
      return 'Please write at least 5 characters for your daily goal.';
    }
    return null;
  };

  const handleSubmitCheckIn = async () => {
    if (!user?.id) {
      Alert.alert('Error', 'User not found. Please log in again.');
      return;
    }

    const validationError = validateInputs();
    if (validationError) {
      Alert.alert('Validation Error', validationError);
      return;
    }

    try {
      setLoading(true);

      const checkInData: CheckInRequest = {
        moodLevel,
        cravingLevel,
        gratitudeEntry: gratitudeEntry.trim(),
        dailyGoal: dailyGoal.trim(),
        triggerAwareness: triggerAwareness.trim() || undefined,
      };

      const response = await progressAPI.submitDailyCheckIn(checkInData);

      // Handle crisis detection
      if (response.crisisTriggered) {
        Alert.alert(
          'Crisis Support Available',
          'We noticed you\'re experiencing high cravings. Would you like to access crisis support resources?',
          [
            { text: 'Not Now', style: 'cancel' },
            { 
              text: 'Get Help', 
              onPress: () => {
                // Navigate to crisis support
                console.log('Navigate to crisis support');
              }
            }
          ]
        );
      }

      // Show success message
      let successMessage = 'Daily check-in completed successfully! ';
      if (response.newAchievements.length > 0) {
        successMessage += `You earned ${response.newAchievements.length} new achievement${response.newAchievements.length > 1 ? 's' : ''}!`;
      }

      Alert.alert('Check-In Complete! 🎉', successMessage, [
        {
          text: 'Great!',
          onPress: () => {
            setHasCheckedInToday(true);
            // Reset form
            setMoodLevel(5);
            setCravingLevel(1);
            setGratitudeEntry('');
            setDailyGoal('');
            setTriggerAwareness('');
          }
        }
      ]);

    } catch (error) {
      console.error('Failed to submit check-in:', error);
      Alert.alert(
        'Error',
        'Failed to submit your check-in. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const renderMoodSlider = () => (
    <Animated.View 
      style={[
        styles.sliderContainer,
        { 
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }
      ]}
    >
      <Text style={styles.sliderLabel}>
        How are you feeling today? {getMoodEmoji(moodLevel)}
      </Text>
      <View style={styles.sliderWrapper}>
        <Text style={styles.sliderValue}>{moodLevel}/10</Text>
        <Slider
          style={styles.slider}
          minimumValue={1}
          maximumValue={10}
          step={1}
          value={moodLevel}
          onValueChange={setMoodLevel}
          minimumTrackTintColor={getMoodColor(moodLevel)}
          maximumTrackTintColor="#E0E0E0"
          thumbStyle={{ backgroundColor: getMoodColor(moodLevel) }}
        />
        <View style={styles.sliderLabels}>
          <Text style={styles.sliderLabelText}>Terrible</Text>
          <Text style={styles.sliderLabelText}>Amazing</Text>
        </View>
      </View>
    </Animated.View>
  );

  const renderCravingSlider = () => (
    <Animated.View 
      style={[
        styles.sliderContainer,
        { 
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }
      ]}
    >
      <Text style={styles.sliderLabel}>
        How strong are your cravings? {cravingLevel >= 8 ? '🚨' : cravingLevel >= 5 ? '⚠️' : '✅'}
      </Text>
      <View style={styles.sliderWrapper}>
        <Text style={[styles.sliderValue, { color: getCravingColor(cravingLevel) }]}>
          {cravingLevel}/10
        </Text>
        <Slider
          style={styles.slider}
          minimumValue={1}
          maximumValue={10}
          step={1}
          value={cravingLevel}
          onValueChange={setCravingLevel}
          minimumTrackTintColor={getCravingColor(cravingLevel)}
          maximumTrackTintColor="#E0E0E0"
          thumbStyle={{ backgroundColor: getCravingColor(cravingLevel) }}
        />
        <View style={styles.sliderLabels}>
          <Text style={styles.sliderLabelText}>None</Text>
          <Text style={styles.sliderLabelText}>Intense</Text>
        </View>
      </View>
      {cravingLevel >= 7 && (
        <View style={styles.warningContainer}>
          <Text style={styles.warningText}>
            ⚠️ High cravings detected. Consider reaching out to your support network.
          </Text>
        </View>
      )}
    </Animated.View>
  );

  if (hasCheckedInToday) {
    return (
      <View style={styles.container}>
        <View style={styles.completedContainer}>
          <Text style={styles.completedIcon}>✅</Text>
          <Text style={styles.completedTitle}>Check-In Complete!</Text>
          <Text style={styles.completedMessage}>
            You've already completed your daily check-in today. Great job staying consistent!
          </Text>
          <TouchableOpacity
            style={styles.viewProgressButton}
            onPress={() => {
              // Navigate to progress screen
              console.log('Navigate to progress screen');
            }}
          >
            <Text style={styles.viewProgressButtonText}>View Your Progress</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Animated.View 
        style={[
          styles.header,
          { 
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <Text style={styles.headerTitle}>Daily Check-In</Text>
        <Text style={styles.headerSubtitle}>
          Take a moment to reflect on your day and set intentions for tomorrow
        </Text>
      </Animated.View>

      {renderMoodSlider()}
      {renderCravingSlider()}

      {/* Gratitude Entry */}
      <Animated.View 
        style={[
          styles.inputContainer,
          { 
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <Text style={styles.inputLabel}>What are you grateful for today? 🙏</Text>
        <TextInput
          style={styles.textInput}
          multiline
          numberOfLines={4}
          placeholder="Write about something you're grateful for today..."
          value={gratitudeEntry}
          onChangeText={setGratitudeEntry}
          maxLength={500}
        />
        <Text style={styles.characterCount}>
          {gratitudeEntry.length}/500 characters
        </Text>
      </Animated.View>

      {/* Daily Goal */}
      <Animated.View 
        style={[
          styles.inputContainer,
          { 
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <Text style={styles.inputLabel}>What's your goal for tomorrow? 🎯</Text>
        <TextInput
          style={styles.textInput}
          multiline
          numberOfLines={3}
          placeholder="Set a positive intention or goal for tomorrow..."
          value={dailyGoal}
          onChangeText={setDailyGoal}
          maxLength={200}
        />
        <Text style={styles.characterCount}>
          {dailyGoal.length}/200 characters
        </Text>
      </Animated.View>

      {/* Trigger Awareness (Optional) */}
      <Animated.View 
        style={[
          styles.inputContainer,
          { 
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <Text style={styles.inputLabel}>
          Any triggers or challenges today? (Optional) 🧠
        </Text>
        <TextInput
          style={styles.textInput}
          multiline
          numberOfLines={3}
          placeholder="Reflect on any triggers you encountered and how you handled them..."
          value={triggerAwareness}
          onChangeText={setTriggerAwareness}
          maxLength={300}
        />
        <Text style={styles.characterCount}>
          {triggerAwareness.length}/300 characters
        </Text>
      </Animated.View>

      {/* Submit Button */}
      <Animated.View 
        style={[
          styles.submitContainer,
          { 
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <TouchableOpacity
          style={[
            styles.submitButton,
            loading && styles.submitButtonDisabled
          ]}
          onPress={handleSubmitCheckIn}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>
            {loading ? 'Submitting...' : 'Complete Check-In ✨'}
          </Text>
        </TouchableOpacity>
      </Animated.View>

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
  sliderContainer: {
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
  sliderLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  sliderWrapper: {
    alignItems: 'center',
  },
  sliderValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 8,
  },
  slider: {
    width: screenWidth - 80,
    height: 40,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: screenWidth - 80,
    marginTop: 8,
  },
  sliderLabelText: {
    fontSize: 12,
    color: '#666',
  },
  warningContainer: {
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  warningText: {
    fontSize: 14,
    color: '#E65100',
    textAlign: 'center',
  },
  inputContainer: {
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
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
    textAlignVertical: 'top',
    minHeight: 80,
  },
  characterCount: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
    marginTop: 4,
  },
  submitContainer: {
    margin: 16,
  },
  submitButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  submitButtonDisabled: {
    backgroundColor: '#999',
    elevation: 1,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  completedContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  completedIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  completedTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 12,
    textAlign: 'center',
  },
  completedMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  viewProgressButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  viewProgressButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 32,
  },
});

export default DailyCheckInScreen;