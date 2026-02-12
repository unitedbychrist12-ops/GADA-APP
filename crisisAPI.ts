import { apiClient } from './apiClient';

export interface CrisisEvent {
  id: string;
  userId: string;
  triggerType: 'sos_button' | 'high_craving' | 'keyword_detection' | 'manual_report';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  timestamp: string;
  responderId?: string;
  status: 'open' | 'in_progress' | 'resolved' | 'escalated';
  resolution?: string;
}

export interface CrisisResponse {
  eventId: string;
  responderId: string;
  responseType: 'message' | 'call' | 'video' | 'escalation';
  responseTime: string;
  notes: string;
}

export interface CrisisContact {
  id: string;
  name: string;
  phone: string;
  relationship: 'sponsor' | 'family' | 'friend' | 'professional';
  isEmergencyContact: boolean;
  isAvailable24x7: boolean;
}

export interface CopingStrategy {
  id: string;
  title: string;
  description: string;
  instructions: string[];
  category: 'breathing' | 'grounding' | 'movement' | 'distraction' | 'mindfulness' | 'support';
  estimatedTime: number; // in minutes
  difficulty: 'easy' | 'medium' | 'advanced';
}

export interface SafetyPlan {
  id: string;
  userId: string;
  warningSigns: string[];
  copingStrategies: string[];
  supportContacts: CrisisContact[];
  professionalContacts: CrisisContact[];
  environmentalSafety: string[];
  reasonsForLiving: string[];
  createdAt: string;
  updatedAt: string;
}

class CrisisAPI {
  async triggerCrisisAlert(
    userId: string,
    triggerType: CrisisEvent['triggerType'],
    severity: CrisisEvent['severity'],
    description?: string,
    location?: { latitude: number; longitude: number }
  ): Promise<CrisisEvent> {
    try {
      const response = await apiClient.post('/crisis/alert', {
        userId,
        triggerType,
        severity,
        description: description || 'Crisis alert triggered',
        location,
      });
      return response.data;
    } catch (error) {
      console.error('Failed to trigger crisis alert:', error);
      throw error;
    }
  }

  async getCrisisEvents(userId: string, limit: number = 20): Promise<CrisisEvent[]> {
    try {
      const response = await apiClient.get(`/crisis/events/${userId}?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get crisis events:', error);
      throw error;
    }
  }

  async updateCrisisEventStatus(
    eventId: string,
    status: CrisisEvent['status'],
    resolution?: string
  ): Promise<void> {
    try {
      await apiClient.patch(`/crisis/events/${eventId}/status`, {
        status,
        resolution,
      });
    } catch (error) {
      console.error('Failed to update crisis event status:', error);
      throw error;
    }
  }

  async respondToCrisis(
    eventId: string,
    responderId: string,
    responseType: CrisisResponse['responseType'],
    notes: string
  ): Promise<CrisisResponse> {
    try {
      const response = await apiClient.post(`/crisis/events/${eventId}/respond`, {
        responderId,
        responseType,
        notes,
      });
      return response.data;
    } catch (error) {
      console.error('Failed to respond to crisis:', error);
      throw error;
    }
  }

  async getCrisisContacts(userId: string): Promise<CrisisContact[]> {
    try {
      const response = await apiClient.get(`/crisis/contacts/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get crisis contacts:', error);
      throw error;
    }
  }

  async addCrisisContact(userId: string, contact: Omit<CrisisContact, 'id'>): Promise<CrisisContact> {
    try {
      const response = await apiClient.post(`/crisis/contacts/${userId}`, contact);
      return response.data;
    } catch (error) {
      console.error('Failed to add crisis contact:', error);
      throw error;
    }
  }

  async updateCrisisContact(contactId: string, updates: Partial<CrisisContact>): Promise<void> {
    try {
      await apiClient.patch(`/crisis/contacts/${contactId}`, updates);
    } catch (error) {
      console.error('Failed to update crisis contact:', error);
      throw error;
    }
  }

  async deleteCrisisContact(contactId: string): Promise<void> {
    try {
      await apiClient.delete(`/crisis/contacts/${contactId}`);
    } catch (error) {
      console.error('Failed to delete crisis contact:', error);
      throw error;
    }
  }

  async getCopingStrategies(category?: CopingStrategy['category']): Promise<CopingStrategy[]> {
    try {
      const url = category ? `/crisis/coping-strategies?category=${category}` : '/crisis/coping-strategies';
      const response = await apiClient.get(url);
      return response.data;
    } catch (error) {
      console.error('Failed to get coping strategies:', error);
      throw error;
    }
  }

  async getCopingStrategy(strategyId: string): Promise<CopingStrategy> {
    try {
      const response = await apiClient.get(`/crisis/coping-strategies/${strategyId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get coping strategy:', error);
      throw error;
    }
  }

  async getSafetyPlan(userId: string): Promise<SafetyPlan | null> {
    try {
      const response = await apiClient.get(`/crisis/safety-plan/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get safety plan:', error);
      return null;
    }
  }

  async createSafetyPlan(userId: string, safetyPlan: Omit<SafetyPlan, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<SafetyPlan> {
    try {
      const response = await apiClient.post(`/crisis/safety-plan/${userId}`, safetyPlan);
      return response.data;
    } catch (error) {
      console.error('Failed to create safety plan:', error);
      throw error;
    }
  }

  async updateSafetyPlan(userId: string, updates: Partial<SafetyPlan>): Promise<SafetyPlan> {
    try {
      const response = await apiClient.patch(`/crisis/safety-plan/${userId}`, updates);
      return response.data;
    } catch (error) {
      console.error('Failed to update safety plan:', error);
      throw error;
    }
  }

  async checkForCrisisKeywords(text: string): Promise<{
    crisisDetected: boolean;
    keywords: string[];
    severity: CrisisEvent['severity'];
    recommendedActions: string[];
  }> {
    try {
      const response = await apiClient.post('/crisis/keyword-check', { text });
      return response.data;
    } catch (error) {
      console.error('Failed to check for crisis keywords:', error);
      throw error;
    }
  }

  async reportCrisis(
    reporterId: string,
    targetUserId: string,
    reason: string,
    description: string
  ): Promise<CrisisEvent> {
    try {
      const response = await apiClient.post('/crisis/report', {
        reporterId,
        targetUserId,
        reason,
        description,
      });
      return response.data;
    } catch (error) {
      console.error('Failed to report crisis:', error);
      throw error;
    }
  }

  async getAvailableCrisisResponders(): Promise<Array<{
    id: string;
    name: string;
    userType: string;
    isOnline: boolean;
    responseTime: number; // average in minutes
    specialties: string[];
  }>> {
    try {
      const response = await apiClient.get('/crisis/responders');
      return response.data;
    } catch (error) {
      console.error('Failed to get available crisis responders:', error);
      throw error;
    }
  }

  async escalateToProfessional(eventId: string, reason: string): Promise<void> {
    try {
      await apiClient.post(`/crisis/events/${eventId}/escalate`, { reason });
    } catch (error) {
      console.error('Failed to escalate to professional:', error);
      throw error;
    }
  }
}

export const crisisAPI = new CrisisAPI();