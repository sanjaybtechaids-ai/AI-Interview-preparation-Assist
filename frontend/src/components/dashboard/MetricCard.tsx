import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Card } from '../common/Card';
import { cn } from '../../utils/formatters';

interface MetricCardProps {
  label: string;
  value: string;
  helper?: string;
  icon: LucideIcon;
  accent?: 'indigo' | 'violet' | 'emerald' | 'slate';
}

const ACCENT_MAP = {
  indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  violet: 'bg-violet-50 text-violet-600 border-violet-100',
  emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  slate: 'bg-slate-100 text-slate-600 border-slate-200',
};

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  helper,
  icon: Icon,
  accent = 'indigo',
}) => {
  return (
    <Card className="transition-shadow hover:shadow-card-hover">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-navy-900 tabular-nums">
            {value}
          </p>
          {helper && (
            <p className="mt-1 truncate text-xs text-slate-500">{helper}</p>
          )}
        </div>
        <div
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border',
            ACCENT_MAP[accent]
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </Card>
  );
};
