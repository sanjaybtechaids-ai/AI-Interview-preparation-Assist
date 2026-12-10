import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, History as HistoryIcon, PlayCircle, Search, Trash2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { extractApiError } from '../services/api';
import { interviewService } from '../services/interviewService';
import { InterviewSession } from '../types';
import { formatDateTime, getDifficultyTone, getScoreTone } from '../utils/formatters';
import { Badge } from '../components/common/Badge';
import { Card } from '../components/common/Card';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { SkeletonBlock } from '../components/common/LoadingSkeleton';
import { InterviewReportModal } from '../components/analytics/InterviewReportModal';

export const History: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useAppContext();

  const [interviews, setInterviews] = useState<InterviewSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [role, setRole] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [status, setStatus] = useState('All');
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'score_desc' | 'score_asc'>(
    'date_desc'
  );

  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<InterviewSession | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await interviewService.getHistory({
        search,
        role,
        difficulty,
        status,
        sort_by: sortBy,
      });
      setInterviews(res.interviews);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [search, role, difficulty, status, sortBy]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadHistory();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadHistory]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await interviewService.deleteInterview(deleteTarget.id);
      setInterviews((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      addToast({
        type: 'success',
        title: 'Session deleted',
        description: deleteTarget.title,
      });
      setDeleteTarget(null);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Delete failed',
        description: extractApiError(err).message,
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Search, Filter & Sort Controls */}
      <Card padding="sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search interview title, role, or category..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              aria-label="Filter by job role"
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700"
            >
              <option value="All">All Roles</option>
              <option value="Python Developer">Python Developer</option>
              <option value="Data Scientist">Data Scientist</option>
              <option value="Machine Learning Engineer">Machine Learning Engineer</option>
              <option value="Full Stack Developer">Full Stack Developer</option>
              <option value="Data Analyst">Data Analyst</option>
              <option value="Java Developer">Java Developer</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              aria-label="Filter by difficulty"
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700"
            >
              <option value="All">All Difficulties</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Filter by completion status"
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700"
            >
              <option value="All">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="In Progress">In Progress</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as 'date_desc' | 'date_asc' | 'score_desc' | 'score_asc'
                )
              }
              aria-label="Sort interviews"
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700"
            >
              <option value="date_desc">Newest First</option>
              <option value="date_asc">Oldest First</option>
              <option value="score_desc">Highest Score</option>
              <option value="score_asc">Lowest Score</option>
            </select>
          </div>
        </div>
      </Card>

      {error && <ErrorBanner message={error} onRetry={loadHistory} />}

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <SkeletonBlock key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : interviews.length === 0 ? (
        <Card padding="lg">
          <EmptyState
            icon={HistoryIcon}
            title="No interview sessions found"
            description="Start a new mock interview or adjust your search and filter criteria to view your historical reports."
            actionLabel="Start New Interview"
            onAction={() => navigate('/interview')}
          />
        </Card>
      ) : (
        <Card padding="none">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <p className="text-xs text-slate-500">
              Showing <strong className="text-navy-900">{interviews.length}</strong> interview
              sessions
            </p>
            <button
              type="button"
              onClick={() => navigate('/interview')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
            >
              <PlayCircle className="h-3.5 w-3.5" />
              New Interview
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">Interview Title</th>
                  <th className="px-5 py-3">Job Role</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Difficulty</th>
                  <th className="px-5 py-3">Score</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {interviews.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-navy-900">{item.title}</p>
                      <p className="text-[11px] text-slate-400">
                        {item.answered_count ?? 0}/{item.num_questions} questions answered
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-700">
                      {item.job_role}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-500">
                      {formatDateTime(item.completed_at || item.created_at)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <Badge tone={getDifficultyTone(item.difficulty)}>{item.difficulty}</Badge>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      {item.overall_score !== null ? (
                        <Badge tone={getScoreTone(item.overall_score)}>
                          {item.overall_score.toFixed(1)}%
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
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedReportId(item.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Report
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Delete ${item.title}`}
                          className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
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

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete interview session?"
        description={`This will permanently delete "${deleteTarget?.title ?? ''}" and its evaluated responses from your history.`}
        confirmLabel="Delete Session"
        destructive
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
