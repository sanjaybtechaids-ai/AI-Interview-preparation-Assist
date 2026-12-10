import { apiClient } from './api';
import { QuestionsResponse } from '../types';

export interface QuestionFilters {
  search?: string;
  language?: string;
  category?: string;
  difficulty?: string;
  role?: string;
  bookmarked_only?: boolean;
}

export const questionService = {
  async getQuestions(filters: QuestionFilters = {}): Promise<QuestionsResponse> {
    const params: Record<string, string | boolean> = {};
    if (filters.search?.trim()) params.search = filters.search.trim();
    if (filters.language && filters.language !== 'All') params.language = filters.language;
    if (filters.category && filters.category !== 'All') params.category = filters.category;
    if (filters.difficulty && filters.difficulty !== 'All') params.difficulty = filters.difficulty;
    if (filters.role && filters.role !== 'All') params.role = filters.role;
    if (filters.bookmarked_only) params.bookmarked_only = true;

    const { data } = await apiClient.get<QuestionsResponse>('/questions', { params });
    return data;
  },

  async toggleBookmark(questionId: string): Promise<{ question_id: string; bookmarked: boolean }> {
    const { data } = await apiClient.post<{ question_id: string; bookmarked: boolean }>(
      `/questions/${encodeURIComponent(questionId)}/bookmark`
    );
    return data;
  },
};
