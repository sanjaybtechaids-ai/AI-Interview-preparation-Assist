import { apiClient } from './api';
import {
  DashboardAnalyticsResponse,
  DetailedPerformanceResponse,
  HealthResponse,
  ModelInsightsResponse,
} from '../types';

export const analyticsService = {
  async getHealth(): Promise<HealthResponse> {
    const { data } = await apiClient.get<HealthResponse>('/health');
    return data;
  },

  async getDashboard(): Promise<DashboardAnalyticsResponse> {
    const { data } = await apiClient.get<DashboardAnalyticsResponse>('/analytics/dashboard');
    return data;
  },

  async getPerformance(): Promise<DetailedPerformanceResponse> {
    const { data } = await apiClient.get<DetailedPerformanceResponse>('/analytics/performance');
    return data;
  },

  async getModelInsights(): Promise<ModelInsightsResponse> {
    const { data } = await apiClient.get<ModelInsightsResponse>('/analytics/model');
    return data;
  },
};
