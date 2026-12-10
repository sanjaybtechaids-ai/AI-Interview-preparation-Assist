import React from 'react';
import { cn } from '../../utils/formatters';

interface ProgressIndicatorProps {
  label: string;
  value: number | null;
  color?: 'indigo' | 'violet' | 'emerald';
  subtitle?: string;
}

const BAR_COLORS = {
  indigo: 'bg-indigo-600',
  violet: 'bg-violet-600',
  emerald: 'bg-emerald-600',
};

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  label,
  value,
  color = 'indigo',
  subtitle,
}) => {
  const safeVal = value !== null && !Number.isNaN(value) ? Math.min(100, Math.max(0, value)) : 0;

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="font-medium text-navy-900">{label}</span>
        <span className="font-semibold text-slate-700 tabular-nums">
          {value !== null ? `${safeVal.toFixed(1)}%` : 'No data'}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={cn('h-full rounded-full transition-all duration-500', BAR_COLORS[color])}
          style={{ width: `${safeVal}%` }}
        />
      </div>
      {subtitle && <p className="mt-1 text-[11px] text-slate-400">{subtitle}</p>}
    </div>
  );
};
