import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { TopNav } from './TopNav';
import { ToastContainer } from '../common/ToastContainer';

const ROUTE_META: Record<string, { title: string; subtitle: string }> = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Interview readiness overview and performance metrics',
  },
  '/interview': {
    title: 'Start Interview',
    subtitle: 'Configure your mock session and receive real-time Scikit-learn evaluation',
  },
  '/questions': {
    title: 'Question Bank',
    subtitle: 'Searchable technical interview library across roles and difficulties',
  },
  '/performance': {
    title: 'My Performance',
    subtitle: 'Longitudinal score trends, topic strengths, and accuracy breakdowns',
  },
  '/history': {
    title: 'Interview History',
    subtitle: 'Review past mock sessions and detailed question-by-question reports',
  },
  '/insights': {
    title: 'Learning Insights',
    subtitle: 'Machine learning pipeline, model metrics, EDA, and readiness predictions',
  },
  '/profile': {
    title: 'Profile',
    subtitle: 'Candidate details and Ether Infotech industrial training background',
  },
  '/settings': {
    title: 'Settings',
    subtitle: 'Default interview preferences and application configuration',
  },
};

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const meta = ROUTE_META[location.pathname] || {
    title: 'AI Interview Preparation Assistant',
    subtitle: 'Machine Learning & Data Science Interview Platform',
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-900">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav
          title={meta.title}
          subtitle={meta.subtitle}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      <ToastContainer />
    </div>
  );
};
