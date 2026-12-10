import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { analyticsService } from '../services/analyticsService';
import { userService } from '../services/userService';
import { HealthResponse, UserProfile, UserSettings } from '../types';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
}

interface AppContextValue {
  profile: UserProfile | null;
  settings: UserSettings | null;
  health: HealthResponse | null;
  backendOnline: boolean;
  toasts: ToastMessage[];
  notifications: AppNotification[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  markNotificationsRead: () => void;
  refreshAppContext: () => Promise<void>;
  setProfileState: (profile: UserProfile) => void;
  setSettingsState: (settings: UserSettings) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [backendOnline, setBackendOnline] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  const markNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const refreshAppContext = useCallback(async () => {
    try {
      const [healthRes, profileRes, settingsRes] = await Promise.all([
        analyticsService.getHealth(),
        userService.getProfile(),
        userService.getSettings(),
      ]);
      setHealth(healthRes);
      setProfile(profileRes);
      setSettings(settingsRes);
      setBackendOnline(true);

      setNotifications([
        {
          id: 'notif-ml-ready',
          title: 'Scikit-learn ML Pipeline Ready',
          detail: `${healthRes.question_count} technical questions loaded · Classifier test accuracy ${(healthRes.classifier_test_accuracy * 100).toFixed(1)}%`,
          time: 'Just now',
          read: false,
        },
        {
          id: 'notif-practice',
          title: 'Interview Practice Workspace',
          detail: 'Start a role-based mock session to generate live TF-IDF & Random Forest analytics.',
          time: 'Today',
          read: false,
        },
      ]);
    } catch {
      setBackendOnline(false);
    }
  }, []);

  useEffect(() => {
    void refreshAppContext();
  }, [refreshAppContext]);

  return (
    <AppContext.Provider
      value={{
        profile,
        settings,
        health,
        backendOnline,
        toasts,
        notifications,
        addToast,
        dismissToast,
        markNotificationsRead,
        refreshAppContext,
        setProfileState: setProfile,
        setSettingsState: setSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used inside AppProvider');
  }
  return ctx;
}
