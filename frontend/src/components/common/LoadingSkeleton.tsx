import React from 'react';
import { cn } from '../../utils/formatters';

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('animate-pulse rounded-lg bg-slate-200/70', className)} />
);

export const DashboardSkeleton: React.FC = () => (
  <div className="space-y-6">
    <SkeletonBlock className="h-28 w-full rounded-xl" />
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[0, 1, 2, 3].map((idx) => (
        <SkeletonBlock key={idx} className="h-28 w-full rounded-xl" />
      ))}
    </div>
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <SkeletonBlock className="h-72 w-full rounded-xl" />
      <SkeletonBlock className="h-72 w-full rounded-xl" />
    </div>
  </div>
);
