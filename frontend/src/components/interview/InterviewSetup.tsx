import React, { useEffect, useState } from 'react';
import { Briefcase, Layers, Play, Sliders, Sparkles } from 'lucide-react';
import { Difficulty, InterviewCategory, JobRole, StartInterviewPayload } from '../../types';
import { Card } from '../common/Card';

const JOB_ROLES: JobRole[] = [
  'Python Developer',
  'Data Scientist',
  'Machine Learning Engineer',
  'Full Stack Developer',
  'Data Analyst',
  'Java Developer',
];

const DIFFICULTIES: Difficulty[] = ['Beginner', 'Intermediate', 'Advanced'];

const CATEGORIES: InterviewCategory[] = [
  'Technical',
  'Programming',
  'Machine Learning',
  'Data Science',
  'SQL',
  'HR',
];

interface InterviewSetupProps {
  defaultDifficulty?: Difficulty;
  defaultQuestionCount?: number;
  loading: boolean;
  onStart: (payload: StartInterviewPayload) => void;
}

export const InterviewSetup: React.FC<InterviewSetupProps> = ({
  defaultDifficulty = 'Intermediate',
  defaultQuestionCount = 5,
  loading,
  onStart,
}) => {
  const [jobRole, setJobRole] = useState<JobRole>('Data Scientist');
  const [difficulty, setDifficulty] = useState<Difficulty>(defaultDifficulty);
  const [category, setCategory] = useState<InterviewCategory>('Machine Learning');
  const [numQuestions, setNumQuestions] = useState<number>(defaultQuestionCount);

  useEffect(() => {
    setDifficulty(defaultDifficulty);
  }, [defaultDifficulty]);

  useEffect(() => {
    setNumQuestions(defaultQuestionCount);
  }, [defaultQuestionCount]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart({
      job_role: jobRole,
      difficulty,
      category,
      num_questions: numQuestions,
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card padding="lg">
        <div className="border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2 text-indigo-600">
            <Sparkles className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-wider">
              Session Configuration
            </span>
          </div>
          <h2 className="mt-1 text-lg font-semibold text-navy-900">
            Configure Your Mock Interview
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Select your target role, topic domain, and difficulty. Every submitted response is
            evaluated in real time by the FastAPI Scikit-learn TF-IDF & concept-coverage pipeline.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-6">
          {/* Job Role */}
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-navy-900">
              <Briefcase className="h-3.5 w-3.5 text-slate-400" />
              Target Job Role
            </label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {JOB_ROLES.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setJobRole(role)}
                  className={`rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                    jobRole === role
                      ? 'border-indigo-600 bg-indigo-50/80 text-indigo-700 ring-1 ring-indigo-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-navy-900">
              <Layers className="h-3.5 w-3.5 text-slate-400" />
              Interview Category
            </label>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                    category === cat
                      ? 'border-indigo-600 bg-indigo-50/80 text-indigo-700 ring-1 ring-indigo-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty & Number of Questions */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-navy-900">
                <Sliders className="h-3.5 w-3.5 text-slate-400" />
                Difficulty Level
              </label>
              <div className="grid grid-cols-3 gap-2">
                {DIFFICULTIES.map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficulty(diff)}
                    className={`rounded-lg border py-2 text-center text-xs font-medium transition ${
                      difficulty === diff
                        ? 'border-indigo-600 bg-indigo-50/80 text-indigo-700 ring-1 ring-indigo-600'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="num-questions-select"
                className="mb-2 flex items-center justify-between text-xs font-semibold text-navy-900"
              >
                <span>Number of Questions</span>
                <span className="font-mono text-indigo-600">{numQuestions} questions</span>
              </label>
              <input
                id="num-questions-select"
                type="range"
                min={1}
                max={10}
                value={numQuestions}
                onChange={(e) => setNumQuestions(Number(e.target.value))}
                className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-indigo-600"
              />
              <div className="mt-1 flex justify-between text-[11px] text-slate-400">
                <span>1 (Quick)</span>
                <span>5 (Standard)</span>
                <span>10 (Deep Dive)</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-stretch justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
            <p className="text-xs text-slate-500">
              Selected: <span className="font-medium text-navy-900">{jobRole}</span> ·{' '}
              <span className="font-medium text-navy-900">{category}</span> ·{' '}
              <span className="font-medium text-navy-900">{difficulty}</span>
            </p>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 disabled:opacity-60"
            >
              <Play className="h-3.5 w-3.5" />
              {loading ? 'Preparing Session...' : 'Start Interview Session'}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
};
