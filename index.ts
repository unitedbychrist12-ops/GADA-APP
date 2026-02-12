// Core User Types
export type UserType = 'board_member' | 'leader' | 'veteran' | 'newcomer';
export type AddictionType = 'gambling' | 'alcohol' | 'drugs' | 'multiple' | 'other';

// User interface for auth compatibility
export interface User {
  id: string;
  email: string;
  username: string;
  userType: UserType;
  addictionType: AddictionType;
  sobrietyDate?: string;
  personalStory?: string;
  location?: {
    city: string;
    state: string;
    country: string;
  };
  privacySettings?: PrivacySettings;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  userType: UserType;
  addictionType: AddictionType;
  sobrietyDate: Date;
  personalStory: string;
  location: {
    city: string;
    state: string;
    country: string;
  };
  privacySettings: PrivacySettings;
  createdAt: Date;
  updatedAt: Date;
}

export interface PrivacySettings {
  showSobrietyDate: boolean;
  showLocation: boolean;
  allowDirectMessages: boolean;
  showInDirectory: boolean;
}

// Progress Tracking Types
export interface ProgressData {
  userId: string;
  sobrietyStartDate: Date;
  currentStreak: number;
  longestStreak: number;
  milestones: Milestone[];
  dailyCheckIns: DailyCheckIn[];
  achievements: Achievement[];
}

export interface DailyCheckIn {
  id: string;
  userId: string;
  date: Date;
  moodLevel: number; // 1-10
  cravingLevel: number; // 1-10
  gratitudeEntry: string;
  dailyGoal: string;
  triggerAwareness: string;
  completed: boolean;
}

export interface Milestone {
  id: string;
  type: 'days_7' | 'days_30' | 'days_90' | 'days_180' | 'days_365' | 'years_multiple';
  achievedDate: Date;
  daysAtAchievement: number;
  celebrated: boolean;
}

export interface Achievement {
  id: string;
  userId: string;
  achievementType: string;
  title: string;
  description: string;
  earnedDate: Date;
  badgeIcon: string;
}

// Messaging Types
export type MessageType = 'text' | 'voice' | 'image' | 'crisis';
export type MessagePriority = 'normal' | 'high' | 'crisis';

export interface Message {
  id: string;
  senderId: string;
  recipientId?: string; // For direct messages
  groupId?: string; // For group messages
  content: string;
  messageType: MessageType;
  timestamp: Date;
  readBy: string[]; // User IDs who have read the message
  reactions: MessageReaction[];
  priority: MessagePriority;
}

export interface MessageReaction {
  userId: string;
  emoji: string;
  timestamp: Date;
}

export interface RecoveryGroup {
  id: string;
  name: string;
  description: string;
  addictionType: string;
  memberIds: string[];
  moderatorIds: string[];
  isPrivate: boolean;
  createdAt: Date;
}

// Crisis Support Types
export type CrisisEventType = 'sos_button' | 'high_craving' | 'keyword_detection' | 'manual_report';
export type CrisisSeverity = 'low' | 'medium' | 'high' | 'critical';
export type CrisisStatus = 'open' | 'in_progress' | 'resolved' | 'escalated';

export interface CrisisEvent {
  id: string;
  userId: string;
  triggerType: CrisisEventType;
  severity: CrisisSeverity;
  description: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  timestamp: Date;
  responderId?: string;
  status: CrisisStatus;
  resolution?: string;
}

// Navigation Types
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  Profile: {userId?: string};
  CheckIn: undefined;
  Messages: undefined;
  Chat: {recipientId: string; recipientName: string};
  GroupChat: {groupId: string; groupName: string};
  VideoCall: {callId: string; isGroup: boolean};
  Crisis: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Progress: undefined;
  Community: undefined;
  Messages: undefined;
  Profile: undefined;
};

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: UserProfile;
  expiresIn: number;
}

export interface ProgressStats {
  currentStreak: number;
  totalDays: number;
  nextMilestone: {
    type: string;
    daysRemaining: number;
  };
  achievements: Achievement[];
  weeklyTrend: {
    averageMood: number;
    averageCraving: number;
    checkInConsistency: number;
  };
}