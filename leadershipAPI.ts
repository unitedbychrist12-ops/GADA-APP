import { apiClient } from './apiClient';

export interface LeadershipRole {
  id: string;
  userId: string;
  roleType: 'guardian' | 'captain' | 'commander' | 'board_member';
  languageCommunity: string;
  region?: string;
  assignedDate: string;
  status: 'active' | 'inactive' | 'suspended';
  specializations: string[];
  mentorshipCapacity: number;
  currentMentees: number;
  performanceRating: number;
  lastActiveDate: string;
}

export interface GuardianshipRelationship {
  id: string;
  guardianId: string;
  newcomerId: string;
  relationshipType: 'primary_guardian' | 'backup_guardian' | 'crisis_support';
  startDate: string;
  endDate?: string;
  status: 'active' | 'completed' | 'transferred' | 'inactive';
  successMetrics: {
    newcomerRetention: boolean;
    milestoneAchievements: number;
    crisisResponseTime: number;
    satisfactionRating: number;
  };
  notes: string;
}

export interface LeadershipOpportunity {
  id: string;
  roleType: 'guardian' | 'captain' | 'commander';
  title: string;
  description: string;
  languageCommunity: string;
  region?: string;
  requirements: {
    minimumSobrietyDays: number;
    requiredLevel: string;
    experienceNeeded: string[];
    timeCommitment: string;
  };
  responsibilities: string[];
  benefits: string[];
  applicationDeadline?: string;
  urgency: 'low' | 'medium' | 'high';
  isOpen: boolean;
}

export interface LeadershipApplication {
  id: string;
  userId: string;
  opportunityId: string;
  applicationText: string;
  experienceHighlights: string[];
  references: string[];
  submittedDate: string;
  status: 'pending' | 'under_review' | 'approved' | 'rejected';
  reviewerId?: string;
  reviewNotes?: string;
  reviewDate?: string;
}

export interface LanguageCommunityStats {
  languageCode: string;
  languageName: string;
  flag: string;
  totalUsers: number;
  activeUsers: number;
  newUsersThisMonth: number;
  retentionRate: number;
  guardians: number;
  captains: number;
  commanders: number;
  boardMembers: number;
  needsGuardians: number;
  needsCaptains: number;
  needsCommanders: number;
}

export interface GuardianMatch {
  guardianId: string;
  guardianName: string;
  matchScore: number;
  matchReasons: string[];
  availability: {
    currentMentees: number;
    maxCapacity: number;
  };
  experience: {
    totalMentees: number;
    successRate: number;
    averageRating: number;
  };
  compatibility: {
    sameAddictionType: boolean;
    sameLanguage: boolean;
    timezoneMatch: boolean;
    locationProximity: string;
  };
}

class LeadershipAPI {
  // Guardian System
  async findGuardianMatch(newcomerId: string): Promise<GuardianMatch[]> {
    try {
      const response = await apiClient.get(`/leadership/guardian-matches/${newcomerId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to find guardian matches:', error);
      throw error;
    }
  }

  async requestGuardianAssignment(newcomerId: string, guardianId: string): Promise<{
    relationshipId: string;
    success: boolean;
  }> {
    try {
      const response = await apiClient.post('/leadership/request-guardian', {
        newcomerId,
        guardianId,
      });
      return response.data;
    } catch (error) {
      console.error('Failed to request guardian assignment:', error);
      throw error;
    }
  }

  async getMyGuardianships(guardianId: string): Promise<GuardianshipRelationship[]> {
    try {
      const response = await apiClient.get(`/leadership/my-guardianships/${guardianId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get guardianships:', error);
      throw error;
    }
  }

  async updateGuardianshipNotes(relationshipId: string, notes: string): Promise<void> {
    try {
      await apiClient.put(`/leadership/guardianship/${relationshipId}/notes`, { notes });
    } catch (error) {
      console.error('Failed to update guardianship notes:', error);
      throw error;
    }
  }

  async completeGuardianship(
    relationshipId: string,
    successMetrics: GuardianshipRelationship['successMetrics'],
    completionNotes: string
  ): Promise<void> {
    try {
      await apiClient.post(`/leadership/guardianship/${relationshipId}/complete`, {
        successMetrics,
        completionNotes,
      });
    } catch (error) {
      console.error('Failed to complete guardianship:', error);
      throw error;
    }
  }

  // Leadership Roles
  async getUserLeadershipRoles(userId: string): Promise<LeadershipRole[]> {
    try {
      const response = await apiClient.get(`/leadership/user-roles/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get user leadership roles:', error);
      throw error;
    }
  }

  async applyForGuardianRole(
    userId: string,
    languageCommunity: string,
    applicationText: string,
    experienceHighlights: string[]
  ): Promise<LeadershipApplication> {
    try {
      const response = await apiClient.post('/leadership/apply-guardian', {
        userId,
        languageCommunity,
        applicationText,
        experienceHighlights,
      });
      return response.data;
    } catch (error) {
      console.error('Failed to apply for guardian role:', error);
      throw error;
    }
  }

  async applyForCaptainRole(
    userId: string,
    languageCommunity: string,
    applicationText: string,
    experienceHighlights: string[],
    references: string[]
  ): Promise<LeadershipApplication> {
    try {
      const response = await apiClient.post('/leadership/apply-captain', {
        userId,
        languageCommunity,
        applicationText,
        experienceHighlights,
        references,
      });
      return response.data;
    } catch (error) {
      console.error('Failed to apply for captain role:', error);
      throw error;
    }
  }

  async promoteToGuardian(userId: string, languageCommunity: string): Promise<LeadershipRole> {
    try {
      const response = await apiClient.post('/leadership/promote-guardian', {
        userId,
        languageCommunity,
      });
      return response.data;
    } catch (error) {
      console.error('Failed to promote to guardian:', error);
      throw error;
    }
  }

  async promoteToCaptain(userId: string, languageCommunity: string): Promise<LeadershipRole> {
    try {
      const response = await apiClient.post('/leadership/promote-captain', {
        userId,
        languageCommunity,
      });
      return response.data;
    } catch (error) {
      console.error('Failed to promote to captain:', error);
      throw error;
    }
  }

  async promoteToCommander(
    userId: string,
    languageCommunity: string,
    region: string
  ): Promise<LeadershipRole> {
    try {
      const response = await apiClient.post('/leadership/promote-commander', {
        userId,
        languageCommunity,
        region,
      });
      return response.data;
    } catch (error) {
      console.error('Failed to promote to commander:', error);
      throw error;
    }
  }

  // Language Community Leadership
  async getLanguageCommunityLeaders(languageCode: string): Promise<{
    guardians: LeadershipRole[];
    captains: LeadershipRole[];
    commanders: LeadershipRole[];
    boardMembers: LeadershipRole[];
    communityStats: LanguageCommunityStats;
  }> {
    try {
      const response = await apiClient.get(`/leadership/community-leaders/${languageCode}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get community leaders:', error);
      throw error;
    }
  }

  async getAllLanguageCommunityStats(): Promise<LanguageCommunityStats[]> {
    try {
      const response = await apiClient.get('/leadership/community-stats');
      return response.data;
    } catch (error) {
      console.error('Failed to get community stats:', error);
      throw error;
    }
  }

  async getLanguageCommunityNeeds(languageCode: string): Promise<{
    guardiansNeeded: number;
    captainsNeeded: number;
    commandersNeeded: number;
    urgentNeeds: Array<{
      type: string;
      description: string;
      priority: 'low' | 'medium' | 'high';
    }>;
  }> {
    try {
      const response = await apiClient.get(`/leadership/community-needs/${languageCode}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get community needs:', error);
      throw error;
    }
  }

  // Leadership Opportunities
  async getAvailableOpportunities(
    userId: string,
    languageCommunity?: string
  ): Promise<LeadershipOpportunity[]> {
    try {
      const params = languageCommunity ? `?language=${languageCommunity}` : '';
      const response = await apiClient.get(`/leadership/opportunities/${userId}${params}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get leadership opportunities:', error);
      throw error;
    }
  }

  async applyForOpportunity(
    userId: string,
    opportunityId: string,
    applicationText: string,
    experienceHighlights: string[],
    references: string[]
  ): Promise<LeadershipApplication> {
    try {
      const response = await apiClient.post('/leadership/apply-opportunity', {
        userId,
        opportunityId,
        applicationText,
        experienceHighlights,
        references,
      });
      return response.data;
    } catch (error) {
      console.error('Failed to apply for opportunity:', error);
      throw error;
    }
  }

  async getUserApplications(userId: string): Promise<LeadershipApplication[]> {
    try {
      const response = await apiClient.get(`/leadership/user-applications/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get user applications:', error);
      throw error;
    }
  }

  // Performance and Analytics
  async getLeadershipPerformance(userId: string): Promise<{
    currentRoles: LeadershipRole[];
    performanceMetrics: {
      menteesGuided: number;
      successRate: number;
      averageRating: number;
      crisisResponseTime: number;
      meetingsHosted: number;
      communityImpact: number;
    };
    achievements: Array<{
      title: string;
      description: string;
      earnedDate: string;
      category: string;
    }>;
    nextPromotionRequirements: Array<{
      requirement: string;
      completed: boolean;
      progress: number;
    }>;
  }> {
    try {
      const response = await apiClient.get(`/leadership/performance/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get leadership performance:', error);
      throw error;
    }
  }

  async updatePerformanceRating(
    roleId: string,
    rating: number,
    feedback: string
  ): Promise<void> {
    try {
      await apiClient.put(`/leadership/role/${roleId}/rating`, {
        rating,
        feedback,
      });
    } catch (error) {
      console.error('Failed to update performance rating:', error);
      throw error;
    }
  }

  // Training and Certification
  async getRequiredTraining(userId: string, roleType: string): Promise<Array<{
    id: string;
    title: string;
    description: string;
    duration: number;
    isRequired: boolean;
    isCompleted: boolean;
    completionDate?: string;
    certificateUrl?: string;
  }>> {
    try {
      const response = await apiClient.get(`/leadership/required-training/${userId}/${roleType}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get required training:', error);
      throw error;
    }
  }

  async startTraining(userId: string, trainingId: string): Promise<{
    sessionId: string;
    trainingContent: any;
  }> {
    try {
      const response = await apiClient.post('/leadership/start-training', {
        userId,
        trainingId,
      });
      return response.data;
    } catch (error) {
      console.error('Failed to start training:', error);
      throw error;
    }
  }

  async completeTraining(
    sessionId: string,
    score: number,
    timeSpent: number
  ): Promise<{
    passed: boolean;
    certificateUrl?: string;
    nextTraining?: string;
  }> {
    try {
      const response = await apiClient.post('/leadership/complete-training', {
        sessionId,
        score,
        timeSpent,
      });
      return response.data;
    } catch (error) {
      console.error('Failed to complete training:', error);
      throw error;
    }
  }

  // Ministry Career Opportunities
  async getMinistryCareerOpportunities(userId: string): Promise<Array<{
    id: string;
    title: string;
    description: string;
    organization: string;
    location: string;
    salaryRange: string;
    requirements: string[];
    responsibilities: string[];
    benefits: string[];
    applicationDeadline: string;
    isEligible: boolean;
  }>> {
    try {
      const response = await apiClient.get(`/leadership/ministry-careers/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get ministry career opportunities:', error);
      throw error;
    }
  }

  async applyForMinistryPosition(
    userId: string,
    positionId: string,
    coverLetter: string,
    resume: string,
    references: string[]
  ): Promise<{
    applicationId: string;
    nextSteps: string[];
  }> {
    try {
      const response = await apiClient.post('/leadership/apply-ministry-position', {
        userId,
        positionId,
        coverLetter,
        resume,
        references,
      });
      return response.data;
    } catch (error) {
      console.error('Failed to apply for ministry position:', error);
      throw error;
    }
  }
}

export const leadershipAPI = new LeadershipAPI();