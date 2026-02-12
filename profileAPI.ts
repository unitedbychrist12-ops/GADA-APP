import { apiClient } from './apiClient';

export interface ProfileCustomization {
  profilePicture: string | null;
  backgroundImage: string | null;
  theme: string;
  badgeDisplay: string;
  privacySettings: {
    showProfilePicture: boolean;
    showBackground: boolean;
    showAchievements: boolean;
    showProgress: boolean;
    [key: string]: boolean;
  };
}

export interface MediaUploadResponse {
  url: string;
  filename: string;
  size: number;
}

class ProfileAPI {
  async getProfileCustomization(userId: string): Promise<ProfileCustomization> {
    try {
      const response = await apiClient.get(`/profile/customization/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get profile customization:', error);
      // Return default customization if not found
      return {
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
      };
    }
  }

  async updateProfileCustomization(userId: string, customization: ProfileCustomization): Promise<void> {
    try {
      await apiClient.put(`/profile/customization/${userId}`, customization);
    } catch (error) {
      console.error('Failed to update profile customization:', error);
      throw error;
    }
  }

  async uploadProfileImage(userId: string, imageAsset: any, type: 'profile' | 'background'): Promise<string> {
    try {
      const formData = new FormData();
      formData.append('image', {
        uri: imageAsset.uri,
        type: imageAsset.type,
        name: imageAsset.fileName || `${type}_${Date.now()}.jpg`,
      } as any);
      formData.append('type', type);

      const response = await apiClient.post(`/profile/upload-image/${userId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data.url;
    } catch (error) {
      console.error('Failed to upload profile image:', error);
      throw error;
    }
  }

  async uploadMediaToPost(userId: string, mediaAsset: any, mediaType: 'image' | 'video'): Promise<MediaUploadResponse> {
    try {
      const formData = new FormData();
      formData.append('media', {
        uri: mediaAsset.uri,
        type: mediaAsset.type,
        name: mediaAsset.fileName || `${mediaType}_${Date.now()}.${mediaType === 'image' ? 'jpg' : 'mp4'}`,
      } as any);
      formData.append('mediaType', mediaType);

      const response = await apiClient.post(`/profile/upload-media/${userId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data;
    } catch (error) {
      console.error('Failed to upload media:', error);
      throw error;
    }
  }

  async getProfilePicture(userId: string): Promise<string | null> {
    try {
      const response = await apiClient.get(`/profile/picture/${userId}`);
      return response.data.url;
    } catch (error) {
      console.error('Failed to get profile picture:', error);
      return null;
    }
  }

  async deleteProfileImage(userId: string, type: 'profile' | 'background'): Promise<void> {
    try {
      await apiClient.delete(`/profile/image/${userId}?type=${type}`);
    } catch (error) {
      console.error('Failed to delete profile image:', error);
      throw error;
    }
  }

  async getPublicProfile(userId: string): Promise<{
    username: string;
    profilePicture: string | null;
    backgroundImage: string | null;
    achievements: any[];
    milestones: any[];
    sobrietyDays: number;
    privacySettings: ProfileCustomization['privacySettings'];
  }> {
    try {
      const response = await apiClient.get(`/profile/public/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get public profile:', error);
      throw error;
    }
  }

  async updatePrivacySettings(userId: string, privacySettings: ProfileCustomization['privacySettings']): Promise<void> {
    try {
      await apiClient.patch(`/profile/privacy/${userId}`, { privacySettings });
    } catch (error) {
      console.error('Failed to update privacy settings:', error);
      throw error;
    }
  }
}

export const profileAPI = new ProfileAPI();