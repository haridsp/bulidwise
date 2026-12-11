import { CountUpValue } from './ui/AnimatedPrimitives';

export default function StatCard({
  title,
  rawValue,
  format = 'number',
  subtitle,
  icon: Icon,
  accent = 'teal',
  badge,
}) {
  const accentStyles = {
    teal: 'bg-teal-500/15 text-teal-600 dark:text-teal-300 ring-1 ring-teal-500/25',
    amber: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 ring-1 ring-amber-500/25',
    sky: 'bg-sky-500/15 text-sky-600 dark:text-sky-300 ring-1 ring-sky-500/25',
    emerald: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 ring-1 ring-emerald-500/25',
  };

  return (
    <div className="glass-card group flex flex-col justify-between rounded-2xl p-5 transition duration-200 hover:-translate-y-1 hover:border-teal-500/35">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            {title}
          </p>
          <p className="font-display mt-2 truncate text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            <CountUpValue value={rawValue} format={format} />
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${
            accentStyles[accent] || accentStyles.teal
          }`}
        >
          {Icon && <Icon className="h-5 w-5" />}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-3 text-xs dark:border-white/10">
        <span className="truncate text-slate-500 dark:text-slate-400">{subtitle}</span>
        {badge && (
          <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
            {badge}
          </span>
        )}
      </div>
    </div>
  );
}
