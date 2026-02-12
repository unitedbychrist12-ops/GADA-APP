import { apiClient } from './apiClient';

export interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  isRTL: boolean;
  isActive: boolean;
  communityStats?: {
    users: number;
    leaders: number;
    sponsors: number;
  };
}

export interface UserLanguagePreference {
  userId: string;
  primaryLanguage: string;
  secondaryLanguages: string[];
  autoTranslate: boolean;
  showOriginalText: boolean;
  updatedAt: string;
}

export interface LanguageCommunityStats {
  languageCode: string;
  totalUsers: number;
  activeUsers: number;
  leaders: number;
  sponsors: number;
  guardians: number;
  captains: number;
  averageSobrietyDays: number;
  recentMilestones: number;
}

class LanguageAPI {
  async getAvailableLanguages(): Promise<Language[]> {
    try {
      const response = await apiClient.get('/api/languages/available');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch available languages:', error);
      throw error;
    }
  }

  async getUserLanguagePreferences(userId: string): Promise<UserLanguagePreference> {
    try {
      const response = await apiClient.get(`/api/languages/preferences/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch user language preferences:', error);
      throw error;
    }
  }

  async updateUserLanguagePreferences(
    userId: string, 
    preferences: Omit<UserLanguagePreference, 'userId' | 'updatedAt'>
  ): Promise<UserLanguagePreference> {
    try {
      const response = await apiClient.put(`/api/languages/preferences/${userId}`, preferences);
      return response.data;
    } catch (error) {
      console.error('Failed to update user language preferences:', error);
      throw error;
    }
  }

  async getLanguageCommunityStats(languageCode: string): Promise<LanguageCommunityStats> {
    try {
      const response = await apiClient.get(`/api/languages/community-stats/${languageCode}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch language community stats:', error);
      throw error;
    }
  }

  async getAllLanguageCommunityStats(): Promise<LanguageCommunityStats[]> {
    try {
      const response = await apiClient.get('/api/languages/community-stats');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch all language community stats:', error);
      throw error;
    }
  }

  async getLanguageSpecificUsers(
    languageCode: string,
    userType?: 'guardian' | 'captain' | 'leader' | 'veteran' | 'newcomer'
  ): Promise<Array<{
    id: string;
    username: string;
    userType: string;
    sobrietyDays: number;
    isAvailableForMentoring: boolean;
  }>> {
    try {
      const params = userType ? { userType } : {};
      const response = await apiClient.get(`/api/languages/users/${languageCode}`, { params });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch language-specific users:', error);
      throw error;
    }
  }

  async translateText(
    text: string,
    fromLanguage: string,
    toLanguage: string
  ): Promise<{
    translatedText: string;
    confidence: number;
    originalText: string;
  }> {
    try {
      const response = await apiClient.post('/api/languages/translate', {
        text,
        fromLanguage,
        toLanguage,
      });
      return response.data;
    } catch (error) {
      console.error('Failed to translate text:', error);
      throw error;
    }
  }

  async getLanguageSpecificContent(
    contentType: 'motivational_messages' | 'crisis_resources' | 'virtue_descriptions',
    languageCode: string
  ): Promise<Array<{
    id: string;
    content: string;
    category?: string;
    metadata?: Record<string, any>;
  }>> {
    try {
      const response = await apiClient.get(`/api/languages/content/${contentType}/${languageCode}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch language-specific content:', error);
      throw error;
    }
  }

  async reportTranslationIssue(
    originalText: string,
    translatedText: string,
    fromLanguage: string,
    toLanguage: string,
    issueDescription: string
  ): Promise<void> {
    try {
      await apiClient.post('/api/languages/translation-feedback', {
        originalText,
        translatedText,
        fromLanguage,
        toLanguage,
        issueDescription,
      });
    } catch (error) {
      console.error('Failed to report translation issue:', error);
      throw error;
    }
  }

  async joinLanguageCommunity(userId: string, languageCode: string): Promise<void> {
    try {
      await apiClient.post('/api/languages/join-community', {
        userId,
        languageCode,
      });
    } catch (error) {
      console.error('Failed to join language community:', error);
      throw error;
    }
  }

  async leaveLanguageCommunity(userId: string, languageCode: string): Promise<void> {
    try {
      await apiClient.delete(`/api/languages/leave-community/${userId}/${languageCode}`);
    } catch (error) {
      console.error('Failed to leave language community:', error);
      throw error;
    }
  }
}

export const languageAPI = new LanguageAPI();