import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Bookmark, BookOpen, ChevronDown, ChevronUp, Play, Search } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { extractApiError } from '../services/api';
import { questionService } from '../services/questionService';
import { Question } from '../types';
import { getDifficultyTone } from '../utils/formatters';
import { Badge } from '../components/common/Badge';
import { Card } from '../components/common/Card';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { SkeletonBlock } from '../components/common/LoadingSkeleton';

export const QuestionBank: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addToast } = useAppContext();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [language, setLanguage] = useState('All');
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const paramSearch = searchParams.get('search');
    if (paramSearch !== null) {
      setSearch(paramSearch);
    }
  }, [searchParams]);

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await questionService.getQuestions({
        search,
        language,
        category,
        difficulty,
        bookmarked_only: bookmarkedOnly,
      });
      setQuestions(res.questions);
      setLanguages(res.filters.languages);
      setCategories(res.filters.categories);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [search, language, category, difficulty, bookmarkedOnly]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadQuestions();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadQuestions]);

  const handleToggleBookmark = async (q: Question) => {
    try {
      const res = await questionService.toggleBookmark(q.id);
      setQuestions((prev) =>
        prev
          .map((item) => (item.id === q.id ? { ...item, bookmarked: res.bookmarked } : item))
          .filter((item) => (!bookmarkedOnly ? true : item.bookmarked))
      );
      addToast({
        type: 'info',
        title: res.bookmarked ? 'Question bookmarked' : 'Bookmark removed',
        description: q.title,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Bookmark failed',
        description: extractApiError(err).message,
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Filter Bar */}
      <Card padding="sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions, concepts, or tags..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              aria-label="Filter by language"
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">All Languages</option>
              {languages.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              aria-label="Filter by difficulty"
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">All Difficulties</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={() => setBookmarkedOnly((b) => !b)}
              className={`flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border text-xs font-medium transition ${
                bookmarkedOnly
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${bookmarkedOnly ? 'fill-indigo-600' : ''}`} />
              Bookmarked
            </button>
          </div>
        </div>
      </Card>

      {error && <ErrorBanner message={error} onRetry={loadQuestions} />}

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <SkeletonBlock key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : questions.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No matching questions found"
          description="Try clearing one of your category, language, or search filters to explore the full technical question bank."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setLanguage('All');
            setCategory('All');
            setDifficulty('All');
            setBookmarkedOnly(false);
          }}
        />
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-slate-500">
            Showing <strong className="text-navy-900">{questions.length}</strong> technical
            questions from the FastAPI repository
          </p>

          {questions.map((q) => {
            const isExpanded = expandedId === q.id;
            return (
              <Card key={q.id} className="transition-shadow hover:shadow-card-hover">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="indigo">{q.category}</Badge>
                      <Badge tone={getDifficultyTone(q.difficulty)}>{q.difficulty}</Badge>
                      <Badge tone="slate">{q.language}</Badge>
                      <span className="text-[11px] text-slate-400">Primary role: {q.role}</span>
                    </div>

                    <h3 className="text-sm font-semibold text-navy-900">{q.title}</h3>
                    <p className="text-xs leading-relaxed text-slate-600">{q.question}</p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {q.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-slate-200/80 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-500"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleBookmark(q)}
                        aria-label={q.bookmarked ? 'Remove bookmark' : 'Bookmark question'}
                        className={`rounded-lg border p-2 transition ${
                          q.bookmarked
                            ? 'border-indigo-200 bg-indigo-50 text-indigo-600'
                            : 'border-slate-200 bg-white text-slate-400 hover:bg-slate-50 hover:text-slate-700'
                        }`}
                      >
                        <Bookmark
                          className={`h-3.5 w-3.5 ${q.bookmarked ? 'fill-indigo-600' : ''}`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => navigate(`/interview?questionId=${encodeURIComponent(q.id)}`)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
                      >
                        <Play className="h-3 w-3" />
                        Practice
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : q.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-indigo-600"
                    >
                      {isExpanded ? (
                        <>
                          Hide guide <ChevronUp className="h-3 w-3" />
                        </>
                      ) : (
                        <>
                          Key concepts <ChevronDown className="h-3 w-3" />
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Expected Key Concepts
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {q.key_concepts.map((concept) => (
                          <Badge key={concept} tone="violet">
                            {concept}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3">
                      <p className="text-[11px] font-semibold text-navy-900">
                        Reference Explanation
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {q.reference_answer}
                      </p>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
