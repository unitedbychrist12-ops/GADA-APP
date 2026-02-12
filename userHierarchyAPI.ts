import { apiClient } from './apiClient';

export interface UserHierarchy {
  userId: string;
  currentType: 'newcomer' | 'warrior' | 'guardian' | 'captain' | 'board_member';
  promotionDate?: string;
  eligibleForPromotion: boolean;
  nextPromotionDate?: string;
  daysUntilPromotion?: number;
  canBecomeGuardian?: boolean;
  canBecomeCaptain?: boolean;
}

export interface UserPermissions {
  canMentor: boolean;
  canModerate: boolean;
  canAccessCrisisSupport: boolean;
  canManageUsers: boolean;
  canViewAnalytics: boolean;
  canHostMeetings: boolean;
  canBecomeGuardian: boolean;
  canBecomeCaptain: boolean;
}

export interface PromotionResult {
  promoted: boolean;
  newUserType: string;
  previousType: string;
  promotionDate: string;
  achievementAwarded?: {
    id: string;
    title: string;
    description: string;
  };
}

export interface PromotionHistory {
  id: string;
  previousType: string;
  newType: string;
  promotionDate: string;
  daysSoberAtPromotion: number;
}

class UserHierarchyAPI {
  async getUserHierarchyStatus(userId: string): Promise<UserHierarchy> {
    try {
      const response = await apiClient.get(`/api/user-hierarchy/status/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch user hierarchy status:', error);
      throw error;
    }
  }

  async checkAndPromoteUser(userId: string): Promise<PromotionResult | null> {
    try {
      const response = await apiClient.post(`/api/user-hierarchy/promote/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to check user promotion:', error);
      throw error;
    }
  }

  async getUserPermissions(userId: string): Promise<UserPermissions> {
    try {
      const response = await apiClient.get(`/api/user-hierarchy/permissions/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch user permissions:', error);
      throw error;
    }
  }

  async getPromotionHistory(userId: string): Promise<PromotionHistory[]> {
    try {
      const response = await apiClient.get(`/api/user-hierarchy/history/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch promotion history:', error);
      throw error;
    }
  }

  async promoteUserManually(
    userId: string, 
    newUserType: string, 
    reason?: string
  ): Promise<PromotionResult> {
    try {
      const response = await apiClient.post(`/api/user-hierarchy/manual-promote/${userId}`, {
        newUserType,
        reason,
      });
      return response.data;
    } catch (error) {
      console.error('Failed to manually promote user:', error);
      throw error;
    }
  }

  async assignGuardianRole(userId: string, menteeId: string): Promise<void> {
    try {
      await apiClient.post('/api/user-hierarchy/assign-guardian', {
        guardianId: userId,
        menteeId,
      });
    } catch (error) {
      console.error('Failed to assign guardian role:', error);
      throw error;
    }
  }

  async removeGuardianRole(userId: string, menteeId: string): Promise<void> {
    try {
      await apiClient.delete(`/api/user-hierarchy/remove-guardian/${userId}/${menteeId}`);
    } catch (error) {
      console.error('Failed to remove guardian role:', error);
      throw error;
    }
  }

  async getAvailableGuardians(languageCode?: string): Promise<Array<{
    id: string;
    username: string;
    sobrietyDays: number;
    currentMentees: number;
    maxMentees: number;
    specialties: string[];
    isAvailable: boolean;
  }>> {
    try {
      const params = languageCode ? { languageCode } : {};
      const response = await apiClient.get('/api/user-hierarchy/available-guardians', { params });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch available guardians:', error);
      throw error;
    }
  }

  async getAvailableCaptains(languageCode?: string): Promise<Array<{
    id: string;
    username: string;
    sobrietyDays: number;
    meetingsHosted: number;
    communityContributions: number;
    canHostMeetings: boolean;
  }>> {
    try {
      const params = languageCode ? { languageCode } : {};
      const response = await apiClient.get('/api/user-hierarchy/available-captains', { params });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch available captains:', error);
      throw error;
    }
  }

  async requestGuardianRole(userId: string, reason: string): Promise<void> {
    try {
      await apiClient.post('/api/user-hierarchy/request-guardian', {
        userId,
        reason,
      });
    } catch (error) {
      console.error('Failed to request guardian role:', error);
      throw error;
    }
  }

  async requestCaptainRole(userId: string, reason: string): Promise<void> {
    try {
      await apiClient.post('/api/user-hierarchy/request-captain', {
        userId,
        reason,
      });
    } catch (error) {
      console.error('Failed to request captain role:', error);
      throw error;
    }
  }
}

export const userHierarchyAPI = new UserHierarchyAPI();