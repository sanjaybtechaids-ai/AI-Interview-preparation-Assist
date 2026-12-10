import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Award,
  BrainCircuit,
  Cpu,
  Database,
  Play,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { analyticsService } from '../services/analyticsService';
import { extractApiError } from '../services/api';
import { ModelInsightsResponse } from '../types';
import { formatDateTime, getDifficultyTone } from '../utils/formatters';
import { Badge } from '../components/common/Badge';
import { Card } from '../components/common/Card';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { DashboardSkeleton } from '../components/common/LoadingSkeleton';

export const Insights: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<ModelInsightsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadInsights = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await analyticsService.getModelInsights();
      setData(res);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInsights();
  }, [loadInsights]);

  if (loading) return <DashboardSkeleton />;
  if (error) return <ErrorBanner message={error} onRetry={loadInsights} />;
  if (!data) return null;

  const { models, dataset_info, evaluation_metrics, user_prediction, trajectory_prediction } =
    data;

  const importanceData = evaluation_metrics.feature_importances.map((f) => ({
    feature: f.feature.replace(/_/g, ' '),
    importance: Number((f.importance * 100).toFixed(1)),
  }));

  return (
    <div className="space-y-6">
      {/* Live User Predictions */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="border-indigo-200/70">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Award className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-navy-900">
                  Live Readiness Classification
                </h2>
                <p className="text-[11px] text-slate-500">
                  Real-time Scikit-learn RandomForestClassifier prediction
                </p>
              </div>
            </div>
            <Badge tone="indigo">Classifier</Badge>
          </div>

          {user_prediction ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-indigo-100 bg-indigo-50/50 p-3.5">
                <div>
                  <p className="text-[11px] font-medium text-slate-500">
                    Predicted Readiness Tier
                  </p>
                  <p className="mt-0.5 text-lg font-semibold text-navy-900">
                    {user_prediction.predicted_tier}
                  </p>
                </div>
                <Badge tone="indigo" className="px-2.5 py-1">
                  Confidence: {(user_prediction.confidence * 100).toFixed(1)}%
                </Badge>
              </div>

              <div className="space-y-2">
                {user_prediction.probabilities.map((p) => (
                  <div key={p.tier} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700">{p.tier}</span>
                      <span className="font-mono text-slate-600">
                        {(p.probability * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-600"
                        style={{ width: `${p.probability * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <EmptyState
              icon={BrainCircuit}
              title="No user interview predictions yet"
              description="Submit at least one evaluated interview answer so the trained Random Forest pipeline can classify your readiness tier."
              actionLabel="Start Interview"
              onAction={() => navigate('/interview')}
            />
          )}
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                <TrendingUp className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-navy-900">
                  Score Trajectory Prediction
                </h2>
                <p className="text-[11px] text-slate-500">
                  Scikit-learn LinearRegression longitudinal trend fit
                </p>
              </div>
            </div>
            <Badge tone="violet">Regression</Badge>
          </div>

          {trajectory_prediction ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                  <p className="text-[11px] text-slate-500">Predicted Next Score</p>
                  <p className="mt-1 text-2xl font-semibold text-navy-900 tabular-nums">
                    {trajectory_prediction.predicted_next_score.toFixed(1)}%
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                  <p className="text-[11px] text-slate-500">Trend Slope / Session</p>
                  <p
                    className={`mt-1 text-2xl font-semibold tabular-nums ${
                      trajectory_prediction.trend_slope_per_session >= 0
                        ? 'text-emerald-600'
                        : 'text-rose-600'
                    }`}
                  >
                    {trajectory_prediction.trend_slope_per_session >= 0 ? '+' : ''}
                    {trajectory_prediction.trend_slope_per_session.toFixed(2)}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                <span>Sessions analyzed: {trajectory_prediction.sessions_analyzed}</span>
                <span className="font-mono">R² = {trajectory_prediction.r2_score}</span>
              </div>
            </div>
          ) : (
            <EmptyState
              icon={TrendingUp}
              title="Trajectory model awaits 2+ sessions"
              description="Complete at least two mock interviews to fit the Scikit-learn LinearRegression trend estimator on your historical scores."
            />
          )}
        </Card>
      </div>

      {/* Industrial Training Data Science Pipeline */}
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-navy-900">
              Data Science & ML Workflow Architecture
            </h2>
            <p className="text-xs text-slate-500">
              End-to-end Scikit-learn & Pandas methodology applied from Ether Infotech industrial training
            </p>
          </div>
          <Badge tone="slate">6-Stage Pipeline</Badge>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.pipeline_stages.map((stage, idx) => (
            <div
              key={stage.stage}
              className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-3.5"
            >
              <span className="text-[11px] font-semibold text-indigo-600">
                0{idx + 1}. {stage.stage}
              </span>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {stage.description}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Deployed Model Information Cards */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-navy-900">Integrated Backend ML Models</h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {models.map((m) => (
            <Card key={m.name} className="flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-navy-900">
                    <Cpu className="h-4 w-4" />
                  </div>
                  <Badge tone="emerald">{m.training_status}</Badge>
                </div>
                <h3 className="text-sm font-semibold text-navy-900">{m.name}</h3>
                <p className="font-mono text-[11px] text-indigo-700">{m.algorithm}</p>
                <p className="text-xs leading-relaxed text-slate-600">{m.purpose}</p>
              </div>
              <div className="space-y-1 border-t border-slate-100 pt-3 text-[11px] text-slate-400">
                {m.vocabulary_size !== undefined && (
                  <p>
                    TF-IDF Vocabulary: <strong className="text-slate-600">{m.vocabulary_size}</strong>{' '}
                    terms ({m.corpus_documents} docs)
                  </p>
                )}
                <p>Library: {m.library}</p>
                <p>Updated: {formatDateTime(m.last_updated)}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Model Evaluation Metrics & Feature Importances */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-navy-900">
                Classifier Evaluation Metrics
              </h3>
              <p className="text-xs text-slate-500">
                Evaluated on {evaluation_metrics.test_samples} held-out test records (80/20 stratified split)
              </p>
            </div>
            <Badge tone="indigo">Scikit-learn Metrics</Badge>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-[11px] text-slate-500">Test Accuracy</p>
              <p className="mt-1 text-lg font-semibold text-navy-900 tabular-nums">
                {(evaluation_metrics.accuracy * 100).toFixed(1)}%
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-[11px] text-slate-500">Weighted Precision</p>
              <p className="mt-1 text-lg font-semibold text-navy-900 tabular-nums">
                {(evaluation_metrics.precision_weighted * 100).toFixed(1)}%
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-[11px] text-slate-500">Weighted Recall</p>
              <p className="mt-1 text-lg font-semibold text-navy-900 tabular-nums">
                {(evaluation_metrics.recall_weighted * 100).toFixed(1)}%
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-[11px] text-slate-500">Weighted F1-Score</p>
              <p className="mt-1 text-lg font-semibold text-navy-900 tabular-nums">
                {(evaluation_metrics.f1_weighted * 100).toFixed(1)}%
              </p>
            </div>
            <div className="col-span-2 rounded-lg border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-[11px] text-slate-500">5-Fold Stratified CV Accuracy</p>
              <p className="mt-1 text-lg font-semibold text-navy-900 tabular-nums">
                {(evaluation_metrics.cv_accuracy_mean * 100).toFixed(1)}%{' '}
                <span className="text-xs font-normal text-slate-500">
                  ± {(evaluation_metrics.cv_accuracy_std * 100).toFixed(1)}%
                </span>
              </p>
            </div>
          </div>

          {/* Confusion Matrix */}
          <div>
            <p className="mb-2 text-xs font-semibold text-navy-900">
              Test Confusion Matrix (Actual rows × Predicted cols)
            </p>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-center text-[11px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                    <th className="px-2.5 py-2 text-left">Actual \ Pred</th>
                    {evaluation_metrics.confusion_matrix.labels.map((lbl) => (
                      <th key={lbl} className="px-2 py-2 font-medium">
                        {lbl.split(' ')[0]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {evaluation_metrics.confusion_matrix.matrix.map((row, rIdx) => (
                    <tr key={rIdx}>
                      <td className="bg-slate-50/60 px-2.5 py-2 text-left font-medium text-navy-900">
                        {evaluation_metrics.confusion_matrix.labels[rIdx]}
                      </td>
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-2 py-2 font-mono ${
                            rIdx === cIdx
                              ? 'bg-indigo-50 font-semibold text-indigo-700'
                              : 'text-slate-600'
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Card>

        {/* Feature Importances */}
        <Card>
          <h3 className="text-sm font-semibold text-navy-900">
            Random Forest Feature Importances
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            Relative contribution (%) of each engineered feature in predicting interview readiness
          </p>
          <div style={{ width: '100%', height: 290 }}>
            <ResponsiveContainer>
              <BarChart
                data={importanceData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 24, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  unit="%"
                />
                <YAxis
                  dataKey="feature"
                  type="category"
                  width={130}
                  tick={{ fontSize: 11, fill: '#334155' }}
                />
                <Tooltip
                  formatter={(value: number) => [`${value}%`, 'Importance']}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="importance" fill="#4f46e5" radius={[0, 5, 5, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Dataset & Pandas EDA */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-indigo-600" />
              <h3 className="text-sm font-semibold text-navy-900">
                Dataset & Pandas EDA Summary
              </h3>
            </div>
            <Badge tone="slate">{dataset_info.dataset_name}</Badge>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-[11px] text-slate-500">Total Records</p>
              <p className="mt-1 text-base font-semibold text-navy-900">
                {dataset_info.total_records}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-[11px] text-slate-500">Features</p>
              <p className="mt-1 text-base font-semibold text-navy-900">
                {dataset_info.feature_count}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-[11px] text-slate-500">Missing Values</p>
              <p className="mt-1 text-base font-semibold text-emerald-700">
                {dataset_info.missing_values}
              </p>
            </div>
          </div>

          <div style={{ width: '100%', height: 210 }}>
            <ResponsiveContainer>
              <BarChart
                data={dataset_info.class_distribution}
                margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="tier" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Records" fill="#7c3aed" radius={[5, 5, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Personalized Question Recommendations */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              <h3 className="text-sm font-semibold text-navy-900">
                Personalized Question Recommendations
              </h3>
            </div>
            <Badge tone="violet">Adaptive Practice</Badge>
          </div>
          <p className="text-xs text-slate-500">
            Selected from unattempted questions prioritizing your lowest-scoring categories
          </p>

          <div className="space-y-2.5">
            {data.recommended_questions.map((q) => (
              <div
                key={q.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200/80 bg-slate-50/50 p-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Badge tone="indigo">{q.category}</Badge>
                    <Badge tone={getDifficultyTone(q.difficulty)}>{q.difficulty}</Badge>
                  </div>
                  <p className="mt-1 truncate text-xs font-semibold text-navy-900">{q.title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/interview?questionId=${encodeURIComponent(q.id)}`)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50"
                >
                  <Play className="h-3 w-3" />
                  Practice
                </button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
