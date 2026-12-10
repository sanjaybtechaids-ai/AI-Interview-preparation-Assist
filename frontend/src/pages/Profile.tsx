import React, { useEffect, useState } from 'react';
import { Award, Briefcase, GraduationCap, Save, User } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { extractApiError } from '../services/api';
import { userService } from '../services/userService';
import { UserProfile } from '../types';
import { Badge } from '../components/common/Badge';
import { Card } from '../components/common/Card';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { SkeletonBlock } from '../components/common/LoadingSkeleton';

export const Profile: React.FC = () => {
  const { profile, setProfileState, addToast } = useAppContext();
  const [form, setForm] = useState<UserProfile>({
    full_name: '',
    email: '',
    target_role: 'Data Scientist',
    experience_level: 'Entry-Level / Trainee',
    training_program: 'Industrial Training — Ether Infotech (Data Science & ML)',
    bio: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = profile ?? (await userService.getProfile());
        setForm(res);
      } catch (err) {
        setError(extractApiError(err).message);
      } finally {
        setLoading(false);
      }
    };
    void init();
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await userService.updateProfile(form);
      setProfileState(updated);
      setForm(updated);
      addToast({
        type: 'success',
        title: 'Profile updated',
        description: 'Your candidate details have been saved.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Save failed',
        description: extractApiError(err).message,
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <SkeletonBlock className="h-96 w-full rounded-xl" />;
  if (error) return <ErrorBanner message={error} />;

  const initials = (form.full_name || 'CU')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header Card */}
      <Card>
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-lg font-semibold text-white">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-navy-900">{form.full_name}</h2>
              <Badge tone="indigo">{form.target_role}</Badge>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">{form.email}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1">
                <GraduationCap className="h-3.5 w-3.5 text-indigo-600" />
                {form.training_program}
              </span>
              <span className="inline-flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                {form.experience_level}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Edit Form */}
      <Card padding="lg">
        <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
          <User className="h-4 w-4 text-indigo-600" />
          <h3 className="text-sm font-semibold text-navy-900">Candidate Information</h3>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Full Name</label>
              <input
                type="text"
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="h-9 w-full rounded-lg border border-slate-200 px-3 text-xs text-navy-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="h-9 w-full rounded-lg border border-slate-200 px-3 text-xs text-navy-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Target Role</label>
              <select
                value={form.target_role}
                onChange={(e) => setForm({ ...form, target_role: e.target.value })}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-navy-900 focus:border-indigo-500 focus:outline-none"
              >
                <option value="Python Developer">Python Developer</option>
                <option value="Data Scientist">Data Scientist</option>
                <option value="Machine Learning Engineer">Machine Learning Engineer</option>
                <option value="Full Stack Developer">Full Stack Developer</option>
                <option value="Data Analyst">Data Analyst</option>
                <option value="Java Developer">Java Developer</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Experience Level
              </label>
              <input
                type="text"
                required
                value={form.experience_level}
                onChange={(e) => setForm({ ...form, experience_level: e.target.value })}
                className="h-9 w-full rounded-lg border border-slate-200 px-3 text-xs text-navy-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Industrial Training / Program
            </label>
            <input
              type="text"
              required
              value={form.training_program}
              onChange={(e) => setForm({ ...form, training_program: e.target.value })}
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-xs text-navy-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Bio & Focus</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full rounded-lg border border-slate-200 p-3 text-xs text-navy-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
              <Award className="h-3.5 w-3.5 text-indigo-500" />
              Persisted in FastAPI SQLite database
            </span>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
};
