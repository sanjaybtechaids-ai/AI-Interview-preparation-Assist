export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function formatDate(isoString: string | null | undefined): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(isoString: string | null | undefined): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatPercent(value: number | null | undefined, decimals = 1): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return `${value.toFixed(decimals)}%`;
}

export function getScoreTone(score: number | null | undefined): 'emerald' | 'indigo' | 'amber' | 'rose' | 'slate' {
  if (score === null || score === undefined) return 'slate';
  if (score >= 80) return 'emerald';
  if (score >= 65) return 'indigo';
  if (score >= 45) return 'amber';
  return 'rose';
}

export function getDifficultyTone(difficulty: string): 'emerald' | 'amber' | 'rose' | 'slate' {
  if (difficulty === 'Beginner') return 'emerald';
  if (difficulty === 'Intermediate') return 'amber';
  if (difficulty === 'Advanced') return 'rose';
  return 'slate';
}
