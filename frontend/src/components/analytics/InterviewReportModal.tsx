import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, X } from 'lucide-react';
import { interviewService } from '../../services/interviewService';
import { extractApiError } from '../../services/api';
import { InterviewResultsResponse } from '../../types';
import { formatDateTime, getDifficultyTone, getScoreTone } from '../../utils/formatters';
import { Badge } from '../common/Badge';
import { ErrorBanner } from '../common/ErrorBanner';
import { SkeletonBlock } from '../common/LoadingSkeleton';

interface InterviewReportModalProps {
  interviewId: string | null;
  onClose: () => void;
}

export const InterviewReportModal: React.FC<InterviewReportModalProps> = ({
  interviewId,
  onClose,
}) => {
  const [data, setData] = useState<InterviewResultsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await interviewService.getResults(id);
      setData(res);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (interviewId) {
      void fetchReport(interviewId);
    } else {
      setData(null);
    }
  }, [interviewId]);

  if (!interviewId) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Interview detailed report"
    >
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Interview Report
            </p>
            <h2 className="mt-0.5 text-base font-semibold text-navy-900">
              {data?.interview.title || 'Loading session report...'}
            </h2>
            {data && (
              <p className="mt-1 text-xs text-slate-500">
                {data.interview.job_role} · {formatDateTime(data.interview.completed_at || data.interview.created_at)}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close report"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {loading && (
            <div className="space-y-3">
              <SkeletonBlock className="h-20 w-full" />
              <SkeletonBlock className="h-32 w-full" />
              <SkeletonBlock className="h-32 w-full" />
            </div>
          )}

          {error && (
            <ErrorBanner
              message={error}
              onRetry={() => {
                if (interviewId) void fetchReport(interviewId);
              }}
            />
          )}

          {!loading && !error && data && (
            <>
              {/* Summary Strip */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                  <p className="text-[11px] text-slate-500">Overall Score</p>
                  <p className="mt-1 text-lg font-semibold text-navy-900 tabular-nums">
                    {data.interview.overall_score !== null
                      ? `${data.interview.overall_score.toFixed(1)}%`
                      : '—'}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                  <p className="text-[11px] text-slate-500">Technical Accuracy</p>
                  <p className="mt-1 text-lg font-semibold text-navy-900 tabular-nums">
                    {data.interview.technical_accuracy !== null
                      ? `${data.interview.technical_accuracy.toFixed(1)}%`
                      : '—'}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                  <p className="text-[11px] text-slate-500">Difficulty</p>
                  <div className="mt-1.5">
                    <Badge tone={getDifficultyTone(data.interview.difficulty)}>
                      {data.interview.difficulty}
                    </Badge>
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                  <p className="text-[11px] text-slate-500">ML Readiness Tier</p>
                  <div className="mt-1.5 flex items-center gap-1">
                    {data.interview.readiness_tier ? (
                      <Badge tone="indigo">
                        <Award className="h-3 w-3" />
                        {data.interview.readiness_tier}
                      </Badge>
                    ) : (
                      <span className="text-xs text-slate-400">Pending completion</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Per-Question Breakdown */}
              <div className="space-y-3">
                {data.results.map((item) => (
                  <div
                    key={item.question_id}
                    className="rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-semibold text-indigo-600">
                          Question {item.order} · {item.category}
                        </span>
                        <h3 className="mt-0.5 text-sm font-semibold text-navy-900">
                          {item.title}
                        </h3>
                      </div>
                      {item.evaluation ? (
                        <Badge tone={getScoreTone(item.evaluation.quality_score)}>
                          Score: {item.evaluation.quality_score.toFixed(1)}%
                        </Badge>
                      ) : (
                        <Badge tone="slate">Not answered</Badge>
                      )}
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {item.question}
                    </p>

                    {item.answer_text && (
                      <div className="mt-3 rounded-lg border border-slate-100 bg-slate-50 p-3">
                        <p className="text-[11px] font-medium text-slate-500">Your Answer</p>
                        <p className="mt-1 whitespace-pre-wrap text-xs text-slate-800">
                          {item.answer_text}
                        </p>
                      </div>
                    )}

                    {item.evaluation && (
                      <div className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-xs">
                        <div className="flex flex-wrap gap-3 text-slate-600">
                          <span>
                            Relevance:{' '}
                            <strong className="text-navy-900">
                              {item.evaluation.relevance_score.toFixed(1)}%
                            </strong>
                          </span>
                          <span>
                            Technical:{' '}
                            <strong className="text-navy-900">
                              {item.evaluation.technical_correctness.toFixed(1)}%
                            </strong>
                          </span>
                          <span>
                            Concepts:{' '}
                            <strong className="text-navy-900">
                              {item.evaluation.concept_coverage.toFixed(1)}%
                            </strong>
                          </span>
                        </div>
                        {item.evaluation.improvement_suggestions.length > 0 && (
                          <div className="flex items-start gap-1.5 text-slate-600">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                            <span>{item.evaluation.improvement_suggestions[0]}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-200 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
