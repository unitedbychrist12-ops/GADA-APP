import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Modal,
  Dimensions,
} from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { profileAPI, ProfileCustomization as ProfileCustomizationData } from '../../services/api/profileAPI';

const { width: screenWidth } = Dimensions.get('window');

interface ProfileCustomizationProps {
  visible: boolean;
  onClose: () => void;
}

const ProfileCustomization: React.FC<ProfileCustomizationProps> = ({ visible, onClose }) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [customization, setCustomization] = useState<ProfileCustomizationData>({
    profilePicture: null,
    backgroundImage: null,
    theme: 'default',
    badgeDisplay: 'all',
    privacySettings: {
      showProfilePicture: true,
      showBackground: true,
      showAchievements: true,
      showProgress: true,
    }
  });
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [imagePickerType, setImagePickerType] = useState<'profile' | 'background'>('profile');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible && user?.id) {
      loadCustomization();
    }
  }, [visible, user?.id]);

  const loadCustomization = async () => {
    try {
      const data = await profileAPI.getProfileCustomization(user!.id);
      setCustomization(data);
    } catch (error) {
      console.error('Failed to load profile customization:', error);
    }
  };

  const handleImagePicker = (type: 'profile' | 'background') => {
    setImagePickerType(type);
    setShowImagePicker(true);
  };

  const selectImage = (source: 'camera' | 'library') => {
    setShowImagePicker(false);
    
    const options = {
      mediaType: 'photo' as const,
      quality: 0.8,
      maxWidth: type === 'profile' ? 400 : 800,
      maxHeight: type === 'profile' ? 400 : 600,
    };

    const callback = (response: any) => {
      if (response.didCancel || response.error) return;
      
      if (response.assets && response.assets[0]) {
        uploadImage(response.assets[0], imagePickerType);
      }
    };

    if (source === 'camera') {
      launchCamera(options, callback);
    } else {
      launchImageLibrary(options, callback);
    }
  };

  const uploadImage = async (imageAsset: any, type: 'profile' | 'background') => {
    try {
      setLoading(true);
      const imageUrl = await profileAPI.uploadProfileImage(user!.id, imageAsset, type);
      
      setCustomization(prev => ({
        ...prev,
        [type === 'profile' ? 'profilePicture' : 'backgroundImage']: imageUrl,
      }));

      Alert.alert('Success', `${type === 'profile' ? 'Profile picture' : 'Background'} updated successfully!`);
    } catch (error) {
      console.error('Failed to upload image:', error);
      Alert.alert('Error', 'Failed to upload image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleThemeChange = (theme: string) => {
    setCustomization(prev => ({ ...prev, theme }));
  };

  const handleBadgeDisplayChange = (display: string) => {
    setCustomization(prev => ({ ...prev, badgeDisplay: display }));
  };

  const handlePrivacyChange = (setting: string, value: boolean) => {
    setCustomization(prev => ({
      ...prev,
      privacySettings: {
        ...prev.privacySettings,
        [setting]: value,
      }
    }));
  };

  const saveCustomization = async () => {
    try {
      setLoading(true);
      await profileAPI.updateProfileCustomization(user!.id, customization);
      Alert.alert('Success', 'Profile customization saved!', [
        { text: 'OK', onPress: onClose }
      ]);
    } catch (error) {
      console.error('Failed to save customization:', error);
      Alert.alert('Error', 'Failed to save changes. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const predefinedBackgrounds = [
    { id: 'nature1', name: 'Mountain Sunrise', url: 'https://example.com/bg1.jpg', preview: '🏔️' },
    { id: 'nature2', name: 'Ocean Waves', url: 'https://example.com/bg2.jpg', preview: '🌊' },
    { id: 'nature3', name: 'Forest Path', url: 'https://example.com/bg3.jpg', preview: '🌲' },
    { id: 'abstract1', name: 'Peaceful Blue', url: 'https://example.com/bg4.jpg', preview: '💙' },
    { id: 'abstract2', name: 'Warm Gradient', url: 'https://example.com/bg5.jpg', preview: '🧡' },
    { id: 'recovery1', name: 'New Beginnings', url: 'https://example.com/bg6.jpg', preview: '🌅' },
    { id: 'recovery2', name: 'Strength & Hope', url: 'https://example.com/bg7.jpg', preview: '💪' },
    { id: 'recovery3', name: 'One Day at a Time', url: 'https://example.com/bg8.jpg', preview: '📅' },
  ];

  const themes = [
    { id: 'default', name: 'Default Green', color: '#4CAF50' },
    { id: 'blue', name: 'Calm Blue', color: '#2196F3' },
    { id: 'purple', name: 'Royal Purple', color: '#9C27B0' },
    { id: 'orange', name: 'Energetic Orange', color: '#FF9800' },
    { id: 'teal', name: 'Peaceful Teal', color: '#009688' },
    { id: 'dark', name: 'Dark Mode', color: '#424242' },
  ];

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.cancelButton}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Customize Profile</Text>
          <TouchableOpacity onPress={saveCustomization} disabled={loading}>
            <Text style={[styles.saveButton, loading && styles.disabledButton]}>
              {loading ? 'Saving...' : 'Save'}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Profile Picture Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Profile Picture</Text>
            <View style={styles.profilePictureContainer}>
              <TouchableOpacity
                style={styles.profilePictureButton}
                onPress={() => handleImagePicker('profile')}
              >
                {customization.profilePicture ? (
                  <Image source={{ uri: customization.profilePicture }} style={styles.profilePicture} />
                ) : (
                  <View style={styles.profilePicturePlaceholder}>
                    <Text style={styles.profilePicturePlaceholderText}>📷</Text>
                    <Text style={styles.profilePicturePlaceholderSubtext}>Add Photo</Text>
                  </View>
                )}
              </TouchableOpacity>
              <Text style={styles.sectionDescription}>
                Choose a profile picture that represents your recovery journey
              </Text>
            </View>
          </View>

          {/* Background Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Background</Text>
            <TouchableOpacity
              style={styles.customBackgroundButton}
              onPress={() => handleImagePicker('background')}
            >
              <Text style={styles.customBackgroundText}>📸 Upload Custom Background</Text>
            </TouchableOpacity>
            
            <Text style={styles.subsectionTitle}>Or choose from our collection:</Text>
            <View style={styles.backgroundGrid}>
              {predefinedBackgrounds.map(bg => (
                <TouchableOpacity
                  key={bg.id}
                  style={[
                    styles.backgroundOption,
                    customization.backgroundImage === bg.url && styles.selectedBackground
                  ]}
                  onPress={() => setCustomization(prev => ({ ...prev, backgroundImage: bg.url }))}
                >
                  <Text style={styles.backgroundPreview}>{bg.preview}</Text>
                  <Text style={styles.backgroundName}>{bg.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Theme Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>App Theme</Text>
            <View style={styles.themeGrid}>
              {themes.map(theme => (
                <TouchableOpacity
                  key={theme.id}
                  style={[
                    styles.themeOption,
                    { backgroundColor: theme.color },
                    customization.theme === theme.id && styles.selectedTheme
                  ]}
                  onPress={() => handleThemeChange(theme.id)}
                >
                  <Text style={styles.themeName}>{theme.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Badge Display Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Achievement Display</Text>
            <View style={styles.badgeOptions}>
              {[
                { id: 'all', name: 'Show All Badges', desc: 'Display all your achievements' },
                { id: 'recent', name: 'Recent Only', desc: 'Show only recent achievements' },
                { id: 'favorites', name: 'Favorites', desc: 'Show only your favorite badges' },
                { id: 'milestones', name: 'Milestones Only', desc: 'Show only milestone achievements' },
              ].map(option => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.badgeOption,
                    customization.badgeDisplay === option.id && styles.selectedBadgeOption
                  ]}
                  onPress={() => handleBadgeDisplayChange(option.id)}
                >
                  <Text style={styles.badgeOptionName}>{option.name}</Text>
                  <Text style={styles.badgeOptionDesc}>{option.desc}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Privacy Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Privacy Settings</Text>
            {[
              { key: 'showProfilePicture', name: 'Show Profile Picture', desc: 'Others can see your profile photo' },
              { key: 'showBackground', name: 'Show Background', desc: 'Others can see your custom background' },
              { key: 'showAchievements', name: 'Show Achievements', desc: 'Display your badges publicly' },
              { key: 'showProgress', name: 'Show Progress', desc: 'Share your sobriety progress' },
            ].map(setting => (
              <View key={setting.key} style={styles.privacySetting}>
                <View style={styles.privacySettingText}>
                  <Text style={styles.privacySettingName}>{setting.name}</Text>
                  <Text style={styles.privacySettingDesc}>{setting.desc}</Text>
                </View>
                <TouchableOpacity
                  style={[
                    styles.privacyToggle,
                    customization.privacySettings[setting.key] && styles.privacyToggleActive
                  ]}
                  onPress={() => handlePrivacyChange(setting.key, !customization.privacySettings[setting.key])}
                >
                  <View style={[
                    styles.privacyToggleThumb,
                    customization.privacySettings[setting.key] && styles.privacyToggleThumbActive
                  ]} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Image Picker Modal */}
        <Modal visible={showImagePicker} transparent animationType="slide">
          <View style={styles.imagePickerOverlay}>
            <View style={styles.imagePickerContainer}>
              <Text style={styles.imagePickerTitle}>
                Choose {imagePickerType === 'profile' ? 'Profile Picture' : 'Background'}
              </Text>
              <TouchableOpacity
                style={styles.imagePickerOption}
                onPress={() => selectImage('camera')}
              >
                <Text style={styles.imagePickerOptionText}>📷 Take Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.imagePickerOption}
                onPress={() => selectImage('library')}
              >
                <Text style={styles.imagePickerOptionText}>🖼️ Choose from Library</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.imagePickerCancel}
                onPress={() => setShowImagePicker(false)}
              >
                <Text style={styles.imagePickerCancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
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
  saveButton: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '600',
  },
  disabledButton: {
    color: '#999',
  },
  content: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    marginVertical: 8,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 12,
  },
  profilePictureContainer: {
    alignItems: 'center',
  },
  profilePictureButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: 'hidden',
  },
  profilePicture: {
    width: '100%',
    height: '100%',
  },
  profilePicturePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
  },
  profilePicturePlaceholderText: {
    fontSize: 32,
    marginBottom: 4,
  },
  profilePicturePlaceholderSubtext: {
    fontSize: 12,
    color: '#666',
  },
  customBackgroundButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  customBackgroundText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  backgroundGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  backgroundOption: {
    width: '48%',
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedBackground: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E8',
  },
  backgroundPreview: {
    fontSize: 32,
    marginBottom: 8,
  },
  backgroundName: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  themeOption: {
    width: '48%',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  selectedTheme: {
    borderColor: '#333',
  },
  themeName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  badgeOptions: {
    gap: 12,
  },
  badgeOption: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedBadgeOption: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E8',
  },
  badgeOptionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  badgeOptionDesc: {
    fontSize: 14,
    color: '#666',
  },
  privacySetting: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  privacySettingText: {
    flex: 1,
  },
  privacySettingName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  privacySettingDesc: {
    fontSize: 14,
    color: '#666',
  },
  privacyToggle: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#E0E0E0',
    padding: 2,
    justifyContent: 'center',
  },
  privacyToggleActive: {
    backgroundColor: '#4CAF50',
  },
  privacyToggleThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  privacyToggleThumbActive: {
    alignSelf: 'flex-end',
  },
  imagePickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  imagePickerContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  imagePickerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  imagePickerOption: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  imagePickerOptionText: {
    fontSize: 16,
    color: '#333',
  },
  imagePickerCancel: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  imagePickerCancelText: {
    fontSize: 16,
    color: '#666',
  },
});

export default ProfileCustomization;