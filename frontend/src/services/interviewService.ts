import { apiClient } from './api';
import {
  CompleteInterviewResponse,
  InterviewResultsResponse,
  InterviewSession,
  StartInterviewPayload,
  StartInterviewResponse,
  SubmitAnswerResponse,
} from '../types';

export interface HistoryFilters {
  search?: string;
  role?: string;
  difficulty?: string;
  status?: string;
  sort_by?: 'date_desc' | 'date_asc' | 'score_desc' | 'score_asc';
}

export const interviewService = {
  async startInterview(payload: StartInterviewPayload): Promise<StartInterviewResponse> {
    const { data } = await apiClient.post<StartInterviewResponse>('/interview/start', payload);
    return data;
  },

  async submitAnswer(
    interviewId: string,
    questionId: string,
    answerText: string
  ): Promise<SubmitAnswerResponse> {
    const { data } = await apiClient.post<SubmitAnswerResponse>('/interview/submit-answer', {
      interview_id: interviewId,
      question_id: questionId,
      answer_text: answerText,
    });
    return data;
  },

  async completeInterview(interviewId: string): Promise<CompleteInterviewResponse> {
    const { data } = await apiClient.post<CompleteInterviewResponse>(
      `/interview/${encodeURIComponent(interviewId)}/complete`
    );
    return data;
  },

  async getResults(interviewId: string): Promise<InterviewResultsResponse> {
    const { data } = await apiClient.get<InterviewResultsResponse>(
      `/interview/${encodeURIComponent(interviewId)}/results`
    );
    return data;
  },

  async getHistory(filters: HistoryFilters = {}): Promise<{ interviews: InterviewSession[]; total: number }> {
    const params: Record<string, string> = {};
    if (filters.search?.trim()) params.search = filters.search.trim();
    if (filters.role && filters.role !== 'All') params.role = filters.role;
    if (filters.difficulty && filters.difficulty !== 'All') params.difficulty = filters.difficulty;
    if (filters.status && filters.status !== 'All') params.status = filters.status;
    if (filters.sort_by) params.sort_by = filters.sort_by;

    const { data } = await apiClient.get<{ interviews: InterviewSession[]; total: number }>(
      '/interview/history',
      { params }
    );
    return data;
  },

  async deleteInterview(interviewId: string): Promise<void> {
    await apiClient.delete(`/interview/${encodeURIComponent(interviewId)}`);
  },

  async clearAllHistory(): Promise<void> {
    await apiClient.delete('/history');
  },
};
