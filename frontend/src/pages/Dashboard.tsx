import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  BarChart2,
  CheckCircle2,
  Eye,
  PlayCircle,
  Target,
  TrendingUp,
} from 'lucide-react';
import { analyticsService } from '../services/analyticsService';
import { extractApiError } from '../services/api';
import { DashboardAnalyticsResponse } from '../types';
import { formatDate, getScoreTone } from '../utils/formatters';
import { Badge } from '../components/common/Badge';
import { Card } from '../components/common/Card';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { DashboardSkeleton } from '../components/common/LoadingSkeleton';
import { MetricCard } from '../components/dashboard/MetricCard';
import { ProgressIndicator } from '../components/dashboard/ProgressIndicator';
import { PerformanceLineChart } from '../components/charts/PerformanceLineChart';
import { TopicBarChart } from '../components/charts/TopicBarChart';
import { SkillsRadarChart } from '../components/charts/SkillsRadarChart';
import { InterviewReportModal } from '../components/analytics/InterviewReportModal';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await analyticsService.getDashboard();
      setData(res);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return <ErrorBanner title="Failed to load dashboard" message={error} onRetry={loadDashboard} />;
  }

  const metrics = data?.metrics;
  const hasTrends = (data?.performance_over_time.length ?? 0) > 0;
  const hasTopics = (data?.topic_performance.length ?? 0) > 0;
  const hasRadar = (data?.radar_skills.length ?? 0) > 0;
  const hasActivity = (data?.recent_activity.length ?? 0) > 0;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <Card className="border-indigo-100 bg-gradient-to-r from-white via-indigo-50/40 to-violet-50/40">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              AI Interview Preparation Assistant
            </p>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-navy-900 sm:text-xl">
              Welcome back! Ready to improve your interview skills?
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Practice role-specific technical questions with real-time Scikit-learn answer
              scoring and skill diagnostics.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/questions')}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              Browse Questions
            </button>
            <button
              type="button"
              onClick={() => navigate('/interview')}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1"
            >
              <PlayCircle className="h-4 w-4" />
              Start New Interview
            </button>
          </div>
        </div>
      </Card>

      {/* Performance Overview Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total Interviews Completed"
          value={metrics ? String(metrics.total_interviews_completed) : '0'}
          helper={
            metrics && metrics.total_questions_answered > 0
              ? `${metrics.total_questions_answered} total answers evaluated`
              : 'No completed sessions yet'
          }
          icon={CheckCircle2}
          accent="indigo"
        />
        <MetricCard
          label="Average Interview Score"
          value={
            metrics?.average_score !== null && metrics?.average_score !== undefined
              ? `${metrics.average_score.toFixed(1)}%`
              : '—'
          }
          helper={
            metrics?.average_score !== null && metrics?.average_score !== undefined
              ? 'Weighted TF-IDF & concept quality'
              : 'Complete a session to compute'
          }
          icon={Award}
          accent="violet"
        />
        <MetricCard
          label="Technical Accuracy"
          value={
            metrics?.technical_accuracy !== null && metrics?.technical_accuracy !== undefined
              ? `${metrics.technical_accuracy.toFixed(1)}%`
              : '—'
          }
          helper={
            metrics?.technical_accuracy !== null && metrics?.technical_accuracy !== undefined
              ? 'Reference alignment & concepts'
              : 'Awaiting evaluated answers'
          }
          icon={Target}
          accent="emerald"
        />
        <MetricCard
          label="Improvement Percentage"
          value={
            metrics?.improvement_percentage !== null &&
            metrics?.improvement_percentage !== undefined
              ? `${metrics.improvement_percentage >= 0 ? '+' : ''}${metrics.improvement_percentage.toFixed(1)}%`
              : '—'
          }
          helper={
            metrics?.improvement_percentage !== null &&
            metrics?.improvement_percentage !== undefined
              ? 'First session vs latest session'
              : 'Requires at least 2 sessions'
          }
          icon={TrendingUp}
          accent="slate"
        />
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Line Chart */}
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-navy-900">
                Interview Performance Over Time
              </h3>
              <p className="text-xs text-slate-500">
                Score trajectory across completed sessions
              </p>
            </div>
            <Badge tone="indigo">Line Trend</Badge>
          </div>
          {hasTrends ? (
            <PerformanceLineChart data={data!.performance_over_time} />
          ) : (
            <EmptyState
              icon={TrendingUp}
              title="No performance history yet"
              description="Complete at least one mock interview to plot your score and technical accuracy trend over time."
              actionLabel="Start First Interview"
              onAction={() => navigate('/interview')}
            />
          )}
        </Card>

        {/* Bar Chart */}
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-navy-900">
                Topic-Wise Performance
              </h3>
              <p className="text-xs text-slate-500">
                Average quality and technical correctness by category
              </p>
            </div>
            <Badge tone="violet">By Topic</Badge>
          </div>
          {hasTopics ? (
            <TopicBarChart data={data!.topic_performance} />
          ) : (
            <EmptyState
              icon={BarChart2}
              title="No topic breakdown yet"
              description="Submit answers across Python, Machine Learning, SQL, or Data Science to visualize category performance."
            />
          )}
        </Card>

        {/* Radar Chart */}
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-navy-900">Skills Assessment</h3>
              <p className="text-xs text-slate-500">
                Your domain scores compared against a 75% readiness benchmark
              </p>
            </div>
            <Badge tone="slate">Radar View</Badge>
          </div>
          {hasRadar ? (
            <SkillsRadarChart data={data!.radar_skills} />
          ) : (
            <EmptyState
              icon={Activity}
              title="Skills profile unavailable"
              description="Your multi-domain competency radar will populate automatically after you submit evaluated answers."
            />
          )}
        </Card>

        {/* Progress Indicators */}
        <Card className="flex flex-col justify-between">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-navy-900">
                  Core Competency Indicators
                </h3>
                <p className="text-xs text-slate-500">
                  Live backend aggregates across evaluated responses
                </p>
              </div>
              <Badge tone="emerald">Backend Metrics</Badge>
            </div>

            <div className="space-y-5 pt-2">
              <ProgressIndicator
                label="Technical Accuracy"
                value={metrics?.technical_accuracy ?? null}
                color="indigo"
                subtitle="Measures alignment with reference technical explanations and key concepts"
              />
              <ProgressIndicator
                label="Communication & Prompt Relevance"
                value={metrics?.communication_relevance ?? null}
                color="violet"
                subtitle="Measures TF-IDF cosine relevance to the interview prompt and clarity"
              />
              <ProgressIndicator
                label="Overall Interview Readiness Score"
                value={metrics?.average_score ?? null}
                color="emerald"
                subtitle="Composite score across completed mock sessions"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-xs text-slate-500">
              Want deeper ML readiness & EDA metrics?
            </span>
            <button
              type="button"
              onClick={() => navigate('/insights')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View ML Insights →
            </button>
          </div>
        </Card>
      </div>

      {/* Recent Interview Activity */}
      <Card padding="none">
        <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-navy-900">Recent Interview Activity</h3>
            <p className="text-xs text-slate-500">
              Latest mock interview sessions stored in your workspace
            </p>
          </div>
          {hasActivity && (
            <button
              type="button"
              onClick={() => navigate('/history')}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all history →
            </button>
          )}
        </div>

        {hasActivity ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Session / Role</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Score</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data!.recent_activity.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">
                      {formatDate(item.date)}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-navy-900">{item.title}</p>
                      <p className="text-[11px] text-slate-500">{item.job_role}</p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <Badge tone="slate">{item.category}</Badge>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      {item.score !== null ? (
                        <Badge tone={getScoreTone(item.score)}>
                          {item.score.toFixed(1)}%
                        </Badge>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <Badge tone={item.status === 'Completed' ? 'emerald' : 'amber'}>
                        {item.status}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedReportId(item.id)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View Report
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6">
            <EmptyState
              icon={PlayCircle}
              title="No interviews recorded yet"
              description="Start your first mock interview to receive instant Scikit-learn evaluations and track your readiness progress here."
              actionLabel="Start New Interview"
              onAction={() => navigate('/interview')}
            />
          </div>
        )}
      </Card>

      <InterviewReportModal
        interviewId={selectedReportId}
        onClose={() => setSelectedReportId(null)}
      />
    </div>
  );
};
