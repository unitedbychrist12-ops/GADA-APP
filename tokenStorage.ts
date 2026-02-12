import * as Keychain from 'react-native-keychain';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ACCESS_TOKEN_KEY = 'gada_access_token';
const REFRESH_TOKEN_KEY = 'gada_refresh_token';

export const tokenStorage = {
  async setTokens(accessToken: string, refreshToken: string): Promise<void> {
    try {
      // Store access token in Keychain (more secure)
      await Keychain.setInternetCredentials(
        ACCESS_TOKEN_KEY,
        'gada_user',
        accessToken
      );

      // Store refresh token in Keychain
      await Keychain.setInternetCredentials(
        REFRESH_TOKEN_KEY,
        'gada_user',
        refreshToken
      );
    } catch (error) {
      console.error('Error storing tokens:', error);
      // Fallback to AsyncStorage if Keychain fails
      await AsyncStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
      await AsyncStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    }
  },

  async setAccessToken(accessToken: string): Promise<void> {
    try {
      await Keychain.setInternetCredentials(
        ACCESS_TOKEN_KEY,
        'gada_user',
        accessToken
      );
    } catch (error) {
      console.error('Error storing access token:', error);
      await AsyncStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    }
  },

  async getAccessToken(): Promise<string | null> {
    try {
      const credentials = await Keychain.getInternetCredentials(ACCESS_TOKEN_KEY);
      if (credentials && credentials.password) {
        return credentials.password;
      }
    } catch (error) {
      console.error('Error getting access token from Keychain:', error);
      // Fallback to AsyncStorage
      try {
        return await AsyncStorage.getItem(ACCESS_TOKEN_KEY);
      } catch (asyncError) {
        console.error('Error getting access token from AsyncStorage:', asyncError);
      }
    }
    return null;
  },

  async getRefreshToken(): Promise<string | null> {
    try {
      const credentials = await Keychain.getInternetCredentials(REFRESH_TOKEN_KEY);
      if (credentials && credentials.password) {
        return credentials.password;
      }
    } catch (error) {
      console.error('Error getting refresh token from Keychain:', error);
      // Fallback to AsyncStorage
      try {
        return await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
      } catch (asyncError) {
        console.error('Error getting refresh token from AsyncStorage:', asyncError);
      }
    }
    return null;
  },

  async clearTokens(): Promise<void> {
    try {
      // Clear from Keychain
      await Keychain.resetInternetCredentials(ACCESS_TOKEN_KEY);
      await Keychain.resetInternetCredentials(REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('Error clearing tokens from Keychain:', error);
    }

    try {
      // Clear from AsyncStorage (fallback)
      await AsyncStorage.removeItem(ACCESS_TOKEN_KEY);
      await AsyncStorage.removeItem(REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('Error clearing tokens from AsyncStorage:', error);
    }
  },

  async hasTokens(): Promise<boolean> {
    const accessToken = await this.getAccessToken();
    const refreshToken = await this.getRefreshToken();
    return !!(accessToken && refreshToken);
  },
};