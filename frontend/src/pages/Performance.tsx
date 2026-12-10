import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  BarChart3,
  CheckCircle2,
  Eye,
  PlayCircle,
  Target,
  TrendingUp,
} from 'lucide-react';
import { analyticsService } from '../services/analyticsService';
import { extractApiError } from '../services/api';
import { DetailedPerformanceResponse } from '../types';
import { getDifficultyTone, getScoreTone } from '../utils/formatters';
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
import { ScoreDonutChart } from '../components/charts/ScoreDonutChart';
import { InterviewReportModal } from '../components/analytics/InterviewReportModal';

export const Performance: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<DetailedPerformanceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  const loadPerformance = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await analyticsService.getPerformance();
      setData(res);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPerformance();
  }, [loadPerformance]);

  if (loading) return <DashboardSkeleton />;
  if (error) return <ErrorBanner message={error} onRetry={loadPerformance} />;

  const overview = data?.overview;
  const hasSessions = (data?.interview_comparisons.length ?? 0) > 0;
  const hasAnswers = (overview?.total_questions_answered ?? 0) > 0;

  if (!hasAnswers && !hasSessions) {
    return (
      <Card padding="lg">
        <EmptyState
          icon={BarChart3}
          title="No performance analytics available yet"
          description="Complete at least one mock interview so the backend can calculate historical trends, topic strengths, answer accuracy, and improvement recommendations."
          actionLabel="Start Mock Interview"
          onAction={() => navigate('/interview')}
        />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Overall Average Score"
          value={
            overview?.average_score !== null && overview?.average_score !== undefined
              ? `${overview.average_score.toFixed(1)}%`
              : '—'
          }
          helper={`${overview?.total_interviews_completed ?? 0} completed interviews`}
          icon={Award}
          accent="indigo"
        />
        <MetricCard
          label="Technical Accuracy"
          value={
            overview?.technical_accuracy !== null && overview?.technical_accuracy !== undefined
              ? `${overview.technical_accuracy.toFixed(1)}%`
              : '—'
          }
          helper="Evaluated against reference explanations"
          icon={Target}
          accent="violet"
        />
        <MetricCard
          label="Concept Coverage Accuracy"
          value={
            overview?.concept_coverage_accuracy !== null &&
            overview?.concept_coverage_accuracy !== undefined
              ? `${overview.concept_coverage_accuracy.toFixed(1)}%`
              : '—'
          }
          helper={`${overview?.total_questions_answered ?? 0} questions answered`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <MetricCard
          label="Score Improvement"
          value={
            overview?.improvement_percentage !== null &&
            overview?.improvement_percentage !== undefined
              ? `${overview.improvement_percentage >= 0 ? '+' : ''}${overview.improvement_percentage.toFixed(1)}%`
              : '—'
          }
          helper="First vs latest completed session"
          icon={TrendingUp}
          accent="slate"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <h3 className="text-sm font-semibold text-navy-900">Historical Score Trends</h3>
          <p className="mb-4 text-xs text-slate-500">
            Session-by-session progression of overall quality and technical accuracy
          </p>
          {data && data.historical_trends.length > 0 ? (
            <PerformanceLineChart data={data.historical_trends} />
          ) : (
            <EmptyState
              icon={TrendingUp}
              title="Complete a full session"
              description="Finish your in-progress interview to record longitudinal session trends."
            />
          )}
        </Card>

        <Card>
          <h3 className="text-sm font-semibold text-navy-900">Answer Score Distribution</h3>
          <p className="mb-4 text-xs text-slate-500">
            Breakdown of individual answer scores across performance tiers
          </p>
          {data && data.score_distribution.length > 0 ? (
            <ScoreDonutChart data={data.score_distribution} />
          ) : (
            <EmptyState
              icon={BarChart3}
              title="No distribution data"
              description="Submit answers to view tier breakdown."
            />
          )}
        </Card>

        <Card>
          <h3 className="text-sm font-semibold text-navy-900">Topic-Wise Performance</h3>
          <p className="mb-4 text-xs text-slate-500">
            Average quality vs technical correctness per technical category
          </p>
          {data && data.topic_performance.length > 0 ? (
            <TopicBarChart data={data.topic_performance} />
          ) : null}
        </Card>

        <Card>
          <h3 className="text-sm font-semibold text-navy-900">Competency Radar</h3>
          <p className="mb-4 text-xs text-slate-500">
            Domain proficiency compared to target 75% readiness benchmark
          </p>
          {data && data.radar_skills.length > 0 ? (
            <SkillsRadarChart data={data.radar_skills} />
          ) : null}
        </Card>
      </div>

      {/* Progress & Recommendations */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="space-y-4">
          <h3 className="text-sm font-semibold text-navy-900">Accuracy Breakdown</h3>
          <ProgressIndicator
            label="Technical Correctness"
            value={overview?.technical_accuracy ?? null}
            color="indigo"
          />
          <ProgressIndicator
            label="Communication Relevance"
            value={overview?.communication_relevance ?? null}
            color="violet"
          />
          <ProgressIndicator
            label="Key Concept Coverage"
            value={overview?.concept_coverage_accuracy ?? null}
            color="emerald"
          />
        </Card>

        <Card className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-navy-900">
                Topic Strengths, Weaknesses & Recommendations
              </h3>
              <p className="text-xs text-slate-500">
                Generated directly from your evaluated topic averages
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/interview')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
            >
              <PlayCircle className="h-3.5 w-3.5" />
              Practice Weak Topics
            </button>
          </div>

          <div className="space-y-2.5">
            {data?.recommendations.map((rec) => (
              <div
                key={rec.category}
                className="flex flex-col justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-50/50 p-3 sm:flex-row sm:items-center"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    {rec.priority === 'High' ? (
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    )}
                    <span className="text-xs font-semibold text-navy-900">{rec.category}</span>
                    <Badge
                      tone={
                        rec.priority === 'High'
                          ? 'rose'
                          : rec.priority === 'Medium'
                            ? 'amber'
                            : 'emerald'
                      }
                    >
                      {rec.priority} Priority
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-600">{rec.recommendation}</p>
                </div>
                <div className="shrink-0 text-left sm:text-right">
                  <p className="text-sm font-semibold text-navy-900 tabular-nums">
                    {rec.average_score.toFixed(1)}%
                  </p>
                  <p className="text-[11px] text-slate-400">{rec.attempts} attempts</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Previous Interview Comparisons */}
      {hasSessions && (
        <Card padding="none">
          <div className="border-b border-slate-200 px-5 py-4">
            <h3 className="text-sm font-semibold text-navy-900">
              Previous Interview Comparisons
            </h3>
            <p className="text-xs text-slate-500">
              Chronological delta comparing each completed interview to the previous session
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Session</th>
                  <th className="px-5 py-3">Difficulty</th>
                  <th className="px-5 py-3">Score</th>
                  <th className="px-5 py-3">Delta</th>
                  <th className="px-5 py-3">Readiness Tier</th>
                  <th className="px-5 py-3 text-right">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data!.interview_comparisons.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-5 py-3 text-slate-600">{row.date}</td>
                    <td className="px-5 py-3 font-medium text-navy-900">{row.title}</td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <Badge tone={getDifficultyTone(row.difficulty)}>{row.difficulty}</Badge>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <Badge tone={getScoreTone(row.score)}>
                        {row.score !== null ? `${row.score.toFixed(1)}%` : '—'}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 font-mono">
                      {row.delta_from_previous !== null ? (
                        <span
                          className={
                            row.delta_from_previous >= 0 ? 'text-emerald-600' : 'text-rose-600'
                          }
                        >
                          {row.delta_from_previous >= 0 ? '+' : ''}
                          {row.delta_from_previous.toFixed(1)}%
                        </span>
                      ) : (
                        <span className="text-slate-400">Baseline</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      {row.readiness_tier ? (
                        <Badge tone="indigo">{row.readiness_tier}</Badge>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedReportId(row.id)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <InterviewReportModal
        interviewId={selectedReportId}
        onClose={() => setSelectedReportId(null)}
      />
    </div>
  );
};
