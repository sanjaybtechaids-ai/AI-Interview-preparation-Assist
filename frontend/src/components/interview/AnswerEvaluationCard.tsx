import React from 'react';
import { CheckCircle2, HelpCircle, Lightbulb, Sparkles, XCircle } from 'lucide-react';
import { AnswerEvaluation } from '../../types';
import { getScoreTone } from '../../utils/formatters';
import { Badge } from '../common/Badge';
import { Card } from '../common/Card';

interface AnswerEvaluationCardProps {
  evaluation: AnswerEvaluation;
  showRecommendedAnswer?: boolean;
}

export const AnswerEvaluationCard: React.FC<AnswerEvaluationCardProps> = ({
  evaluation,
  showRecommendedAnswer = true,
}) => {
  const qualityTone = getScoreTone(evaluation.quality_score);

  return (
    <Card className="space-y-5 border-indigo-200/70 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-navy-900">ML Answer Evaluation</h3>
            <p className="text-[11px] text-slate-500">
              Evaluated via Scikit-learn TF-IDF cosine similarity & concept matching
            </p>
          </div>
        </div>
        <Badge tone={qualityTone} className="px-2.5 py-1 text-xs font-semibold">
          Quality Score: {evaluation.quality_score.toFixed(1)} / 100
        </Badge>
      </div>

      {/* Sub-metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-3">
          <p className="text-[11px] font-medium text-slate-500">Relevance</p>
          <p className="mt-1 text-lg font-semibold text-navy-900 tabular-nums">
            {evaluation.relevance_score.toFixed(1)}%
          </p>
        </div>
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-3">
          <p className="text-[11px] font-medium text-slate-500">Technical Correctness</p>
          <p className="mt-1 text-lg font-semibold text-navy-900 tabular-nums">
            {evaluation.technical_correctness.toFixed(1)}%
          </p>
        </div>
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-3">
          <p className="text-[11px] font-medium text-slate-500">Concept Coverage</p>
          <p className="mt-1 text-lg font-semibold text-navy-900 tabular-nums">
            {evaluation.concept_coverage.toFixed(1)}%
          </p>
        </div>
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-3">
          <p className="text-[11px] font-medium text-slate-500">Word Count</p>
          <p className="mt-1 text-lg font-semibold text-navy-900 tabular-nums">
            {evaluation.word_count}
          </p>
        </div>
      </div>

      {/* Strengths & Missing Concepts */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-emerald-200/70 bg-emerald-50/40 p-3.5">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Strengths & Matched Concepts
          </p>
          {evaluation.strengths.length > 0 ? (
            <ul className="mt-2 space-y-1.5 text-xs text-emerald-900/90">
              {evaluation.strengths.map((item, idx) => (
                <li key={idx} className="leading-relaxed">
                  • {item}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-slate-500">No strengths recorded.</p>
          )}
          {evaluation.matched_concepts.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {evaluation.matched_concepts.map((c) => (
                <Badge key={c} tone="emerald">
                  {c}
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-lg border border-amber-200/80 bg-amber-50/40 p-3.5">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
            <XCircle className="h-3.5 w-3.5 text-amber-600" />
            Missing Concepts
          </p>
          {evaluation.missing_concepts.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {evaluation.missing_concepts.map((c) => (
                <Badge key={c} tone="amber">
                  {c}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-xs text-emerald-700">
              All core concepts were addressed in your response.
            </p>
          )}
        </div>
      </div>

      {/* Improvement Suggestions */}
      {evaluation.improvement_suggestions.length > 0 && (
        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-navy-900">
            <Lightbulb className="h-3.5 w-3.5 text-indigo-600" />
            Improvement Suggestions
          </p>
          <ul className="mt-2 space-y-1 text-xs text-slate-600">
            {evaluation.improvement_suggestions.map((sug, idx) => (
              <li key={idx}>• {sug}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Recommended Answer */}
      {showRecommendedAnswer && evaluation.recommended_answer && (
        <div className="rounded-lg border border-indigo-100 bg-indigo-50/40 p-3.5">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-indigo-950">
            <HelpCircle className="h-3.5 w-3.5 text-indigo-600" />
            Recommended Reference Explanation
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
            {evaluation.recommended_answer}
          </p>
        </div>
      )}

      {/* Raw ML Cosine Details */}
      {evaluation.model_details && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-400">
          <span>{evaluation.model_details.vectorizer}</span>
          <span className="font-mono">
            cos(answer, ref) = {evaluation.model_details.tfidf_reference_similarity} · cos(answer, prompt) ={' '}
            {evaluation.model_details.tfidf_question_similarity}
          </span>
        </div>
      )}
    </Card>
  );
};
