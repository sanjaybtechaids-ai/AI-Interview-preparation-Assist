import { apiClient } from './api';
import { UserProfile, UserSettings } from '../types';

export const userService = {
  async getProfile(): Promise<UserProfile> {
    const { data } = await apiClient.get<UserProfile>('/profile');
    return data;
  },

  async updateProfile(profile: UserProfile): Promise<UserProfile> {
    const { data } = await apiClient.put<UserProfile>('/profile', profile);
    return data;
  },

  async getSettings(): Promise<UserSettings> {
    const { data } = await apiClient.get<UserSettings>('/settings');
    return data;
  },

  async updateSettings(settings: UserSettings): Promise<UserSettings> {
    const { data } = await apiClient.put<UserSettings>('/settings', settings);
    return data;
  },
};
