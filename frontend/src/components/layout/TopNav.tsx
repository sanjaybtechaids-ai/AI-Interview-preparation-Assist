import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  Menu,
  PlayCircle,
  Search,
  Settings,
  User,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

interface TopNavProps {
  title: string;
  subtitle?: string;
  onOpenMobileMenu: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  title,
  subtitle,
  onOpenMobileMenu,
}) => {
  const navigate = useNavigate();
  const { profile, backendOnline, notifications, markNotificationsRead } = useAppContext();

  const [searchTerm, setSearchTerm] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (!trimmed) return;
    navigate(`/questions?search=${encodeURIComponent(trimmed)}`);
  };

  const initials = (profile?.full_name || 'CU')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200/90 bg-white/90 px-4 backdrop-blur-sm sm:px-6">
      {/* Left: Mobile Toggle + Page Title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold tracking-tight text-navy-900 sm:text-lg">
            {title}
          </h1>
          {subtitle && (
            <p className="hidden truncate text-xs text-slate-500 sm:block">{subtitle}</p>
          )}
        </div>
      </div>

      {/* Right: Search, API Status, Notifications, Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        <form onSubmit={handleSearchSubmit} className="relative hidden md:block">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search questions..."
            aria-label="Search question bank"
            className="h-9 w-56 rounded-lg border border-slate-200 bg-slate-50/70 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 transition focus:w-64 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </form>

        <div
          className={`hidden items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium sm:inline-flex ${
            backendOnline
              ? 'border-emerald-200/80 bg-emerald-50/80 text-emerald-700'
              : 'border-amber-200/80 bg-amber-50/80 text-amber-800'
          }`}
          title={backendOnline ? 'FastAPI ML server connected' : 'Waiting for FastAPI backend'}
        >
          {backendOnline ? (
            <Wifi className="h-3 w-3" />
          ) : (
            <WifiOff className="h-3 w-3" />
          )}
          <span>{backendOnline ? 'API Connected' : 'API Offline'}</span>
        </div>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              const next = !notifOpen;
              setNotifOpen(next);
              if (next) markNotificationsRead();
            }}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-navy-900"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-indigo-600" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-100 px-2.5 py-2">
                <span className="text-xs font-semibold text-navy-900">Notifications</span>
                <span className="text-[11px] text-slate-400">{notifications.length} updates</span>
              </div>
              <div className="mt-1 max-h-64 space-y-1 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="px-3 py-6 text-center text-xs text-slate-400">
                    No notifications yet.
                  </p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className="flex items-start gap-2.5 rounded-lg px-2.5 py-2 hover:bg-slate-50"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-navy-900">{n.title}</p>
                        <p className="mt-0.5 text-[11px] leading-snug text-slate-500">{n.detail}</p>
                        <p className="mt-1 text-[10px] text-slate-400">{n.time}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((p) => !p)}
            className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-navy-900 transition hover:bg-slate-50"
            aria-label="User menu"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-600 text-[11px] font-semibold text-white">
              {initials}
            </span>
            <span className="hidden max-w-[110px] truncate sm:inline">
              {profile?.full_name || 'Candidate'}
            </span>
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
              <div className="border-b border-slate-100 px-3 py-2">
                <p className="truncate text-xs font-semibold text-navy-900">
                  {profile?.full_name || 'Candidate User'}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {profile?.email || 'candidate@etherinfotech.example'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/interview');
                }}
                className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-50"
              >
                <PlayCircle className="h-3.5 w-3.5 text-indigo-600" />
                Start New Interview
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/profile');
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-50"
              >
                <User className="h-3.5 w-3.5 text-slate-500" />
                Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/settings');
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-50"
              >
                <Settings className="h-3.5 w-3.5 text-slate-500" />
                Settings
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
