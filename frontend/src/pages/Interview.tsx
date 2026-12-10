import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  FileText,
  RotateCcw,
  Send,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { extractApiError } from '../services/api';
import { interviewService } from '../services/interviewService';
import {
  AnswerEvaluation,
  CompleteInterviewResponse,
  InterviewSession,
  Question,
  StartInterviewPayload,
} from '../types';
import { getDifficultyTone, getScoreTone } from '../utils/formatters';
import { Badge } from '../components/common/Badge';
import { Card } from '../components/common/Card';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { AnswerEvaluationCard } from '../components/interview/AnswerEvaluationCard';
import { InterviewSetup } from '../components/interview/InterviewSetup';
import { InterviewReportModal } from '../components/analytics/InterviewReportModal';

export const Interview: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { settings, addToast } = useAppContext();

  const [session, setSession] = useState<InterviewSession | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answersMap, setAnswersMap] = useState<Record<string, string>>({});
  const [evaluationsMap, setEvaluationsMap] = useState<Record<string, AnswerEvaluation>>({});

  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completionResult, setCompletionResult] = useState<CompleteInterviewResponse | null>(null);
  const [reportId, setReportId] = useState<string | null>(null);

  const handleStartSession = async (payload: StartInterviewPayload) => {
    setStarting(true);
    setError(null);
    setCompletionResult(null);
    try {
      const res = await interviewService.startInterview(payload);
      setSession(res.interview);
      setQuestions(res.questions);
      setCurrentIdx(0);
      setAnswersMap({});
      setEvaluationsMap({});
      addToast({
        type: 'info',
        title: 'Interview session started',
        description: `${res.questions.length} question${res.questions.length > 1 ? 's' : ''} ready for evaluation.`,
      });
    } catch (err) {
      const apiErr = extractApiError(err);
      setError(apiErr.message);
      addToast({ type: 'error', title: 'Could not start session', description: apiErr.message });
    } finally {
      setStarting(false);
    }
  };

  // Support direct "Practice Question" launch from Question Bank
  useEffect(() => {
    const qId = searchParams.get('questionId');
    if (qId && !session && !starting) {
      void handleStartSession({
        job_role: 'Data Scientist',
        difficulty: 'Intermediate',
        category: 'Technical',
        num_questions: 1,
        question_id: qId,
      });
      setSearchParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const currentQuestion = questions[currentIdx];
  const currentAnswer = currentQuestion ? answersMap[currentQuestion.id] || '' : '';
  const currentEvaluation = currentQuestion ? evaluationsMap[currentQuestion.id] : undefined;
  const answeredCount = Object.keys(evaluationsMap).length;

  const handleSubmitAnswer = async () => {
    if (!session || !currentQuestion) return;
    if (!currentAnswer.trim()) {
      addToast({
        type: 'warning',
        title: 'Answer required',
        description: 'Please write your technical explanation before submitting.',
      });
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await interviewService.submitAnswer(
        session.id,
        currentQuestion.id,
        currentAnswer.trim()
      );
      setEvaluationsMap((prev) => ({
        ...prev,
        [currentQuestion.id]: res.evaluation,
      }));
      if (res.session_progress.running_average_score !== null) {
        setSession((prev) =>
          prev
            ? { ...prev, overall_score: res.session_progress.running_average_score }
            : prev
        );
      }
      addToast({
        type: 'success',
        title: 'Answer evaluated',
        description: `Quality score: ${res.evaluation.quality_score.toFixed(1)} / 100`,
      });
    } catch (err) {
      const apiErr = extractApiError(err);
      setError(apiErr.message);
      addToast({ type: 'error', title: 'Evaluation failed', description: apiErr.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteSession = async () => {
    if (!session) return;
    if (answeredCount === 0) {
      addToast({
        type: 'warning',
        title: 'Submit at least one answer',
        description: 'Evaluate at least one question before finishing the session.',
      });
      return;
    }

    setCompleting(true);
    setError(null);
    try {
      const res = await interviewService.completeInterview(session.id);
      setCompletionResult(res);
      setSession(res.interview);
      addToast({
        type: 'success',
        title: 'Interview completed',
        description: `Predicted readiness: ${res.readiness_prediction.predicted_tier}`,
      });
    } catch (err) {
      const apiErr = extractApiError(err);
      setError(apiErr.message);
      addToast({ type: 'error', title: 'Failed to complete interview', description: apiErr.message });
    } finally {
      setCompleting(false);
    }
  };

  const handleReset = () => {
    setSession(null);
    setQuestions([]);
    setCurrentIdx(0);
    setAnswersMap({});
    setEvaluationsMap({});
    setCompletionResult(null);
    setError(null);
  };

  // 1. Setup View
  if (!session) {
    return (
      <div className="space-y-4">
        {error && <ErrorBanner message={error} onRetry={() => setError(null)} />}
        <InterviewSetup
          defaultDifficulty={settings?.default_difficulty}
          defaultQuestionCount={settings?.default_question_count}
          loading={starting}
          onStart={handleStartSession}
        />
      </div>
    );
  }

  // 2. Completed Summary View
  if (completionResult) {
    const { interview, readiness_prediction } = completionResult;
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Card padding="lg" className="border-indigo-200/80">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <div className="flex items-center gap-2 text-emerald-600">
                <CheckCircle2 className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Session Completed
                </span>
              </div>
              <h2 className="mt-1 text-xl font-semibold text-navy-900">{interview.title}</h2>
              <p className="mt-1 text-xs text-slate-500">
                {answeredCount} of {questions.length} questions evaluated by FastAPI + Scikit-learn
              </p>
            </div>
            <Badge tone="indigo" className="px-3 py-1.5 text-xs font-semibold">
              <Award className="h-3.5 w-3.5" />
              {readiness_prediction.predicted_tier} ({(readiness_prediction.confidence * 100).toFixed(0)}% conf.)
            </Badge>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-xs text-slate-500">Overall Score</p>
              <p className="mt-1 text-2xl font-semibold text-navy-900 tabular-nums">
                {interview.overall_score !== null ? `${interview.overall_score.toFixed(1)}%` : '—'}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-xs text-slate-500">Technical Accuracy</p>
              <p className="mt-1 text-2xl font-semibold text-navy-900 tabular-nums">
                {interview.technical_accuracy !== null
                  ? `${interview.technical_accuracy.toFixed(1)}%`
                  : '—'}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-xs text-slate-500">Prompt Relevance</p>
              <p className="mt-1 text-2xl font-semibold text-navy-900 tabular-nums">
                {interview.relevance_score !== null
                  ? `${interview.relevance_score.toFixed(1)}%`
                  : '—'}
              </p>
            </div>
          </div>

          {/* Class Probabilities */}
          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
            <p className="text-xs font-semibold text-navy-900">
              RandomForestClassifier Readiness Probabilities
            </p>
            <div className="mt-3 space-y-2.5">
              {readiness_prediction.probabilities.map((prob) => (
                <div key={prob.tier} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700">{prob.tier}</span>
                    <span className="font-mono text-slate-600">
                      {(prob.probability * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${prob.probability * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Configure Another Interview
            </button>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setReportId(interview.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                <FileText className="h-3.5 w-3.5" />
                View Detailed Report
              </button>
              <button
                type="button"
                onClick={() => navigate('/performance')}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Go to Performance Analytics
              </button>
            </div>
          </div>
        </Card>

        <InterviewReportModal interviewId={reportId} onClose={() => setReportId(null)} />
      </div>
    );
  }

  // 3. Active Interview Workspace
  const progressPercent = Math.round(((currentIdx + 1) / Math.max(questions.length, 1)) * 100);
  const wordCount = currentAnswer.trim() ? currentAnswer.trim().split(/\s+/).length : 0;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {error && <ErrorBanner message={error} onRetry={() => setError(null)} />}

      {/* Top Session Progress Bar */}
      <Card padding="sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-navy-900">{session.title}</p>
            <p className="text-[11px] text-slate-500">
              Question {currentIdx + 1} of {questions.length} · {answeredCount} evaluated
              {session.overall_score !== null && (
                <> · Running avg: <strong className="text-indigo-600">{session.overall_score.toFixed(1)}%</strong></>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Exit Session
            </button>
            <button
              type="button"
              onClick={handleCompleteSession}
              disabled={completing || answeredCount === 0}
              className="rounded-lg bg-navy-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-navy-800 disabled:opacity-50"
            >
              {completing ? 'Finalizing...' : 'Finish & Score Session'}
            </button>
          </div>
        </div>

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Question Step Dots */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {questions.map((q, idx) => {
            const isEvaluated = Boolean(evaluationsMap[q.id]);
            const isCurrent = idx === currentIdx;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`h-7 min-w-[28px] rounded-md border px-2 text-xs font-medium transition ${
                  isCurrent
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : isEvaluated
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Question & Answer Card */}
      {currentQuestion && (
        <Card padding="lg" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="indigo">{currentQuestion.category}</Badge>
              <Badge tone={getDifficultyTone(currentQuestion.difficulty)}>
                {currentQuestion.difficulty}
              </Badge>
              <Badge tone="slate">{currentQuestion.language}</Badge>
            </div>
            {currentEvaluation && (
              <Badge tone={getScoreTone(currentEvaluation.quality_score)}>
                Evaluated: {currentEvaluation.quality_score.toFixed(1)}%
              </Badge>
            )}
          </div>

          <div>
            <h2 className="text-base font-semibold text-navy-900 sm:text-lg">
              {currentQuestion.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {currentQuestion.question}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {currentQuestion.tags.map((tag) => (
              <span
                key={tag}
                className="rounded border border-slate-200/80 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-500"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Answer Textarea */}
          <div className="pt-2">
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="answer-editor" className="text-xs font-semibold text-navy-900">
                Your Answer
              </label>
              <span className="text-[11px] text-slate-400">
                {wordCount} {wordCount === 1 ? 'word' : 'words'} · Ctrl+Enter to submit
              </span>
            </div>
            <textarea
              id="answer-editor"
              rows={7}
              value={currentAnswer}
              onChange={(e) =>
                setAnswersMap((prev) => ({ ...prev, [currentQuestion.id]: e.target.value }))
              }
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  e.preventDefault();
                  void handleSubmitAnswer();
                }
              }}
              placeholder="Write a structured, clear technical explanation covering core mechanisms, trade-offs, and practical usage..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/40 p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                disabled={currentIdx === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Previous Question
              </button>
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                disabled={currentIdx === questions.length - 1}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                Next Question
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleSubmitAnswer}
              disabled={submitting || !currentAnswer.trim()}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting
                ? 'Evaluating with Scikit-learn...'
                : currentEvaluation
                  ? 'Re-evaluate Answer'
                  : 'Submit Answer'}
            </button>
          </div>
        </Card>
      )}

      {/* Real-time ML Evaluation Card */}
      {currentEvaluation && (
        <AnswerEvaluationCard
          evaluation={currentEvaluation}
          showRecommendedAnswer={settings?.show_recommended_answers ?? true}
        />
      )}
    </div>
  );
};
