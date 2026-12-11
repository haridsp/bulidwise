import { useEffect, useState } from 'react';
import { formatCurrency, formatNumber } from '../../utils/calculations';

/**
 * Smoothly counts up numeric KPI values on mount or change.
 */
export function CountUpValue({ value, format = 'number', duration = 650 }) {
  const target = Number(value) || 0;
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [displayValue, setDisplayValue] = useState(target);

  useEffect(() => {
    if (prefersReducedMotion) {
      return undefined;
    }

    let frameId;
    const startValue = 0;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Ease out cubic
      const eased = 1 - (1 - progress) ** 3;
      const current = startValue + (target - startValue) * eased;
      setDisplayValue(progress >= 1 ? target : Math.round(current));
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [target, duration, prefersReducedMotion]);

  const shown = prefersReducedMotion ? target : displayValue;
  if (format === 'currency') {
    return <span>{formatCurrency(shown)}</span>;
  }
  return <span>{formatNumber(shown)}</span>;
}

/**
 * Circular SVG progress ring with smooth stroke transition.
 */
export function ProgressRing({
  progress = 0,
  size = 52,
  strokeWidth = 5,
  status = 'Active',
}) {
  const clamped = Math.max(0, Math.min(100, Number(progress) || 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    status === 'Completed'
      ? '#10b981'
      : status === 'Planning'
      ? '#f59e0b'
      : '#14b8a6';

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200 dark:text-white/10"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <span className="absolute text-[11px] font-bold text-slate-900 dark:text-white">
        {clamped}%
      </span>
    </div>
  );
}

/**
 * Skeleton loader for dashboard KPIs and project cards.
 */
export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-40 rounded-2xl border border-slate-200 bg-white/70 p-6 dark:border-white/10 dark:bg-slate-900/50" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className="h-32 rounded-2xl border border-slate-200 bg-white/70 p-5 dark:border-white/10 dark:bg-slate-900/50"
          >
            <div className="h-3 w-24 rounded bg-slate-200 dark:bg-white/10" />
            <div className="mt-4 h-7 w-32 rounded bg-slate-200 dark:bg-white/10" />
            <div className="mt-6 h-3 w-28 rounded bg-slate-200 dark:bg-white/10" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-56 rounded-2xl border border-slate-200 bg-white/70 p-5 dark:border-white/10 dark:bg-slate-900/50"
          >
            <div className="flex justify-between">
              <div className="h-5 w-40 rounded bg-slate-200 dark:bg-white/10" />
              <div className="h-12 w-12 rounded-full bg-slate-200 dark:bg-white/10" />
            </div>
            <div className="mt-6 h-16 rounded-xl bg-slate-200/70 dark:bg-white/5" />
            <div className="mt-5 flex gap-2">
              <div className="h-8 flex-1 rounded-xl bg-slate-200 dark:bg-white/10" />
              <div className="h-8 w-20 rounded-xl bg-slate-200 dark:bg-white/10" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
