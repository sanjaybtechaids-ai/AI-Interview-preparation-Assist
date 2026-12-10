import React, { useEffect, useState } from 'react';
import { RefreshCw, Save, Server, Sliders, Trash2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { API_BASE_URL, extractApiError } from '../services/api';
import { interviewService } from '../services/interviewService';
import { userService } from '../services/userService';
import { Difficulty, UserSettings } from '../types';
import { Badge } from '../components/common/Badge';
import { Card } from '../components/common/Card';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { SkeletonBlock } from '../components/common/LoadingSkeleton';

export const Settings: React.FC = () => {
  const { settings, health, backendOnline, setSettingsState, refreshAppContext, addToast } =
    useAppContext();

  const [form, setForm] = useState<UserSettings>({
    default_difficulty: 'Intermediate',
    default_question_count: 5,
    show_recommended_answers: true,
    email_notifications: true,
    compact_mode: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        const res = settings ?? (await userService.getSettings());
        setForm(res);
      } catch {
        // Keep fallback state if backend offline
      } finally {
        setLoading(false);
      }
    };
    void init();
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await userService.updateSettings(form);
      setSettingsState(updated);
      setForm(updated);
      addToast({
        type: 'success',
        title: 'Settings saved',
        description: 'Interview workspace preferences updated.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Failed to save settings',
        description: extractApiError(err).message,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleClearHistory = async () => {
    setClearing(true);
    try {
      await interviewService.clearAllHistory();
      addToast({
        type: 'success',
        title: 'History cleared',
        description: 'All mock interview sessions and answer records were removed.',
      });
      setClearDialogOpen(false);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Failed to clear history',
        description: extractApiError(err).message,
      });
    } finally {
      setClearing(false);
    }
  };

  if (loading) return <SkeletonBlock className="h-80 w-full rounded-xl" />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Interview Preferences */}
      <Card padding="lg">
        <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
          <Sliders className="h-4 w-4 text-indigo-600" />
          <h2 className="text-sm font-semibold text-navy-900">Interview Preferences</h2>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Default Difficulty
              </label>
              <select
                value={form.default_difficulty}
                onChange={(e) =>
                  setForm({ ...form, default_difficulty: e.target.value as Difficulty })
                }
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-navy-900"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Default Questions per Session
              </label>
              <input
                type="number"
                min={1}
                max={15}
                value={form.default_question_count}
                onChange={(e) =>
                  setForm({ ...form, default_question_count: Number(e.target.value) || 5 })
                }
                className="h-9 w-full rounded-lg border border-slate-200 px-3 text-xs text-navy-900"
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-4">
            <label className="flex items-center justify-between gap-4 rounded-lg border border-slate-200/80 p-3">
              <div>
                <p className="text-xs font-semibold text-navy-900">
                  Show Recommended Reference Answers
                </p>
                <p className="text-[11px] text-slate-500">
                  Display reference explanation immediately after submitting each answer
                </p>
              </div>
              <input
                type="checkbox"
                checked={form.show_recommended_answers}
                onChange={(e) =>
                  setForm({ ...form, show_recommended_answers: e.target.checked })
                }
                className="h-4 w-4 rounded accent-indigo-600"
              />
            </label>

            <label className="flex items-center justify-between gap-4 rounded-lg border border-slate-200/80 p-3">
              <div>
                <p className="text-xs font-semibold text-navy-900">Session Progress Alerts</p>
                <p className="text-[11px] text-slate-500">
                  Show toast reminders and completion feedback in workspace
                </p>
              </div>
              <input
                type="checkbox"
                checked={form.email_notifications}
                onChange={(e) => setForm({ ...form, email_notifications: e.target.checked })}
                className="h-4 w-4 rounded accent-indigo-600"
              />
            </label>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </Card>

      {/* Backend Diagnostics */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Server className="h-4 w-4 text-indigo-600" />
            <div>
              <h3 className="text-sm font-semibold text-navy-900">FastAPI Backend Connection</h3>
              <p className="font-mono text-[11px] text-slate-500">{API_BASE_URL}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone={backendOnline ? 'emerald' : 'rose'}>
              {backendOnline ? 'Healthy' : 'Disconnected'}
            </Badge>
            <button
              type="button"
              onClick={() => void refreshAppContext()}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Check Health
            </button>
          </div>
        </div>
        {health && (
          <div className="mt-4 grid grid-cols-1 gap-2 rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs text-slate-600 sm:grid-cols-3">
            <span>Questions loaded: {health.question_count}</span>
            <span>TF-IDF vocab: {health.tfidf_vocabulary_size}</span>
            <span>Classifier acc: {(health.classifier_test_accuracy * 100).toFixed(1)}%</span>
          </div>
        )}
      </Card>

      {/* Danger Zone */}
      <Card className="border-rose-200/80">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-semibold text-rose-900">Clear Practice History</h3>
            <p className="text-xs text-slate-500">
              Reset all recorded mock interviews and evaluated answers to return to a clean slate.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setClearDialogOpen(true)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear All History
          </button>
        </div>
      </Card>

      <ConfirmDialog
        open={clearDialogOpen}
        title="Clear all interview history?"
        description="This permanently deletes all saved interview sessions and evaluated answers. Bookmarked questions and your profile are preserved."
        confirmLabel="Yes, Clear History"
        destructive
        loading={clearing}
        onConfirm={handleClearHistory}
        onCancel={() => setClearDialogOpen(false)}
      />
    </div>
  );
};
