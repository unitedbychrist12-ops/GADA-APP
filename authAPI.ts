import { ApiResponse, AuthResponse, UserProfile } from '@/types';
import { apiClient } from './apiClient';

export const authAPI = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', {
      email,
      password,
    });

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Login failed');
    }

    return response.data.data;
  },

  async register(userData: {
    email: string;
    password: string;
    username: string;
    addictionType: string;
    sobrietyDate: string;
  }): Promise<AuthResponse> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/register', userData);

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Registration failed');
    }

    return response.data.data;
  },

  async refreshToken(refreshToken: string): Promise<{ accessToken: string; expiresIn: number }> {
    const response = await apiClient.post<ApiResponse<{ accessToken: string; expiresIn: number }>>(
      '/auth/refresh',
      { refreshToken }
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Token refresh failed');
    }

    return response.data.data;
  },

  async logout(): Promise<void> {
    const response = await apiClient.post<ApiResponse<void>>('/auth/logout');

    if (!response.data.success) {
      throw new Error(response.data.error || 'Logout failed');
    }
  },

  async getCurrentUser(): Promise<UserProfile> {
    const response = await apiClient.get<ApiResponse<UserProfile>>('/auth/me');

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to get user data');
    }

    return response.data.data;
  },

  async forgotPassword(email: string): Promise<void> {
    const response = await apiClient.post<ApiResponse<void>>('/auth/forgot-password', {
      email,
    });

    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to send reset email');
    }
  },

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const response = await apiClient.post<ApiResponse<void>>('/auth/reset-password', {
      token,
      newPassword,
    });

    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to reset password');
    }
  },
};