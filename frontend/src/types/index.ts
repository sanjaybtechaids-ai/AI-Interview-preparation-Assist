export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type JobRole =
  | 'Python Developer'
  | 'Data Scientist'
  | 'Machine Learning Engineer'
  | 'Full Stack Developer'
  | 'Data Analyst'
  | 'Java Developer';

export type InterviewCategory =
  | 'Technical'
  | 'Programming'
  | 'Machine Learning'
  | 'Data Science'
  | 'SQL'
  | 'HR';

export interface Question {
  id: string;
  title: string;
  question: string;
  role: string;
  roles: string[];
  category: string;
  language: string;
  difficulty: Difficulty;
  tags: string[];
  key_concepts: string[];
  reference_answer: string;
  bookmarked: boolean;
}

export interface QuestionsResponse {
  questions: Question[];
  total: number;
  filters: {
    languages: string[];
    categories: string[];
    difficulties: Difficulty[];
  };
}

export interface InterviewSession {
  id: string;
  title: string;
  job_role: string;
  difficulty: Difficulty;
  category: string;
  num_questions: number;
  question_ids: string[];
  status: 'In Progress' | 'Completed';
  overall_score: number | null;
  technical_accuracy: number | null;
  relevance_score: number | null;
  readiness_tier: string | null;
  readiness_confidence: number | null;
  created_at: string;
  completed_at: string | null;
  answered_count?: number;
}

export interface AnswerEvaluation {
  question_id: string;
  quality_score: number;
  relevance_score: number;
  technical_correctness: number;
  concept_coverage: number;
  word_count: number;
  matched_concepts: string[];
  missing_concepts: string[];
  strengths: string[];
  improvement_suggestions: string[];
  recommended_answer: string;
  submitted_at: string;
  model_details?: {
    vectorizer: string;
    similarity_metric: string;
    tfidf_question_similarity: number;
    tfidf_reference_similarity: number;
  };
}

export interface StartInterviewPayload {
  job_role: string;
  difficulty: Difficulty;
  category: string;
  num_questions: number;
  question_id?: string;
}

export interface StartInterviewResponse {
  interview: InterviewSession;
  questions: Question[];
}

export interface SubmitAnswerResponse {
  evaluation: AnswerEvaluation;
  session_progress: {
    interview_id: string;
    answered_count: number;
    total_questions: number;
    running_average_score: number | null;
  };
}

export interface CompleteInterviewResponse {
  interview: InterviewSession;
  readiness_prediction: ReadinessPrediction;
}

export interface ReadinessPrediction {
  predicted_tier: string;
  confidence: number;
  probabilities: Array<{ tier: string; probability: number }>;
  input_features?: Record<string, number>;
}

export interface QuestionResultItem {
  order: number;
  question_id: string;
  title: string;
  question: string;
  category: string;
  difficulty: Difficulty;
  tags: string[];
  reference_answer: string;
  answer_text: string | null;
  evaluation: (AnswerEvaluation & { answer_text?: string }) | null;
}

export interface InterviewResultsResponse {
  interview: InterviewSession;
  results: QuestionResultItem[];
}

export interface DashboardMetrics {
  total_interviews_completed: number;
  total_questions_answered: number;
  average_score: number | null;
  technical_accuracy: number | null;
  communication_relevance: number | null;
  improvement_percentage: number | null;
}

export interface PerformanceTimePoint {
  label: string;
  date: string;
  score: number;
  technical_accuracy: number;
  relevance: number;
  category: string;
}

export interface TopicPerformanceItem {
  topic: string;
  score: number;
  technical: number;
  attempts: number;
}

export interface RadarSkillItem {
  skill: string;
  score: number;
  benchmark: number;
}

export interface RecentActivityItem {
  id: string;
  title: string;
  date: string;
  category: string;
  job_role: string;
  score: number | null;
  status: 'In Progress' | 'Completed';
}

export interface DashboardAnalyticsResponse {
  metrics: DashboardMetrics;
  performance_over_time: PerformanceTimePoint[];
  topic_performance: TopicPerformanceItem[];
  radar_skills: RadarSkillItem[];
  recent_activity: RecentActivityItem[];
}

export interface TopicRecommendation {
  category: string;
  average_score: number;
  technical_accuracy: number;
  concept_coverage: number;
  attempts: number;
  priority: 'High' | 'Medium' | 'Low';
  recommendation: string;
}

export interface InterviewComparisonItem {
  id: string;
  title: string;
  date: string;
  category: string;
  difficulty: Difficulty;
  score: number | null;
  technical_accuracy: number | null;
  relevance_score: number | null;
  delta_from_previous: number | null;
  readiness_tier: string | null;
}

export interface DetailedPerformanceResponse {
  overview: DashboardMetrics & {
    concept_coverage_accuracy: number | null;
  };
  historical_trends: PerformanceTimePoint[];
  topic_performance: TopicPerformanceItem[];
  radar_skills: RadarSkillItem[];
  score_distribution: Array<{ name: string; value: number }>;
  strengths: TopicRecommendation[];
  weaknesses: TopicRecommendation[];
  recommendations: TopicRecommendation[];
  interview_comparisons: InterviewComparisonItem[];
}

export interface ModelDescriptor {
  name: string;
  algorithm: string;
  library: string;
  training_status: string;
  purpose: string;
  last_updated: string;
  vocabulary_size?: number;
  corpus_documents?: number;
}

export interface ModelInsightsResponse {
  models: ModelDescriptor[];
  dataset_info: {
    dataset_name: string;
    total_records: number;
    feature_count: number;
    target_classes: string[];
    missing_values: number;
    class_distribution: Array<{ tier: string; count: number }>;
    feature_stats: Record<string, { mean: number; std: number; min: number; max: number }>;
    target_correlations: Record<string, number>;
  };
  evaluation_metrics: {
    train_samples: number;
    test_samples: number;
    accuracy: number;
    precision_weighted: number;
    recall_weighted: number;
    f1_weighted: number;
    cv_accuracy_mean: number;
    cv_accuracy_std: number;
    confusion_matrix: {
      labels: string[];
      matrix: number[][];
    };
    feature_importances: Array<{ feature: string; importance: number }>;
  };
  user_prediction: ReadinessPrediction | null;
  trajectory_prediction: {
    algorithm: string;
    sessions_analyzed: number;
    trend_slope_per_session: number;
    predicted_next_score: number;
    r2_score: number;
  } | null;
  topic_patterns: TopicRecommendation[];
  recommended_questions: Question[];
  pipeline_stages: Array<{ stage: string; description: string }>;
}

export interface UserProfile {
  full_name: string;
  email: string;
  target_role: string;
  experience_level: string;
  training_program: string;
  bio: string;
  updated_at?: string;
}

export interface UserSettings {
  default_difficulty: Difficulty;
  default_question_count: number;
  show_recommended_answers: boolean;
  email_notifications: boolean;
  compact_mode: boolean;
  updated_at?: string;
}

export interface HealthResponse {
  status: string;
  service: string;
  timestamp: string;
  ml_models_loaded: boolean;
  question_count: number;
  tfidf_vocabulary_size: number;
  classifier_test_accuracy: number;
}
