import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CalendarCheck2, CheckCircle2, Clock, Pencil, Trash2 } from 'lucide-react';
import {
  calculateCostEstimate,
  computeCostBreakdown,
  formatCurrency,
  formatNumber,
  generateSchedulePhases,
} from '../../utils/calculations';
import ProjectSelectorBar from '../ProjectSelectorBar';
import { ProgressRing } from '../ui/AnimatedPrimitives';

const STATUS_BADGE_MAP = {
  within: 'bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300',
  exceeded: 'bg-rose-500/15 text-rose-700 ring-1 ring-rose-500/30 dark:text-rose-300',
  utilized: 'bg-amber-500/15 text-amber-700 ring-1 ring-amber-500/30 dark:text-amber-300',
};

const BAR_COLOR_MAP = {
  within: 'bg-emerald-500',
  exceeded: 'bg-rose-500',
  utilized: 'bg-amber-500',
};

const PIE_COLORS = ['#14b8a6', '#0ea5e9', '#f59e0b', '#6366f1'];

function formatCompactInr(val) {
  const num = Number(val) || 0;
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
  return formatCurrency(num);
}

export default function CostEstimationView({
  projects,
  selectedProject,
  onSelectProject,
  onEditProject,
  onDeleteProject,
}) {
  if (!selectedProject) {
    return (
      <div className="glass-card rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
        Create a project first to inspect cost breakdowns, charts, and milestone timelines.
      </div>
    );
  }

  const estimate = calculateCostEstimate(selectedProject);
  const breakdown = computeCostBreakdown(selectedProject);
  const phases = generateSchedulePhases(selectedProject);
  const { budgetComparison } = estimate;

  const budgetUsagePct =
    estimate.availableBudget > 0
      ? Math.min(100, Math.round((estimate.estimatedTotalCost / estimate.availableBudget) * 100))
      : 100;

  const pieData = [
    { name: 'Base Materials', value: estimate.baseMaterialCost },
    { name: 'Base Labour', value: estimate.baseLabourCost },
    { name: 'Additional Expenses', value: estimate.additionalExpensesTotal },
    { name: 'Contingency', value: estimate.contingencyAllowance },
  ];

  const comparisonData = [
    { name: 'Base Cost', amount: estimate.baseConstructionCost, fill: '#0ea5e9' },
    {
      name: 'Addl. + Contingency',
      amount: estimate.additionalExpensesTotal + estimate.contingencyAllowance,
      fill: '#14b8a6',
    },
    { name: 'Est. Total', amount: estimate.estimatedTotalCost, fill: '#f59e0b' },
    {
      name: 'Available Budget',
      amount: estimate.availableBudget,
      fill: budgetComparison.status === 'exceeded' ? '#f43f5e' : '#10b981',
    },
  ];

  return (
    <div className="space-y-6">
      <ProjectSelectorBar
        projects={projects}
        selectedProject={selectedProject}
        onSelectProject={onSelectProject}
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEditProject(selectedProject)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-amber-400 hover:text-amber-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-amber-400/50 dark:hover:text-amber-300"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => onDeleteProject(selectedProject)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-600 hover:text-white dark:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          </div>
        }
      />

      {/* Rate Index Notice */}
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-5 py-3.5 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
        <strong className="font-semibold">Indian Rate Index Basis:</strong>{' '}
        {estimate.buildingType} in{' '}
        <span className="font-semibold">{estimate.locationInfo.matchedLocation}</span> (
        {estimate.locationInfo.tier}, multiplier {estimate.locationInfo.multiplier.toFixed(2)}x,
        floor factor {estimate.floorMultiplier.toFixed(2)}x). Preliminary planning estimate in INR.
      </div>

      {/* Primary Cost & Budget Summary Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="glass-card flex flex-col justify-between rounded-2xl p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Base Construction Cost
              </p>
              <span className="rounded-md bg-sky-500/15 px-2 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                Core Civil
              </span>
            </div>
            <p className="font-display mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(estimate.baseConstructionCost)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {formatNumber(estimate.area)} sq. ft. ×{' '}
              {formatCurrency(estimate.applicableBaseRatePerSqFt)} / sq. ft.
            </p>
          </div>

          <div className="mt-4 space-y-1.5 border-t border-slate-200/70 pt-3 text-xs dark:border-white/10">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Base Material Cost</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {formatCurrency(estimate.baseMaterialCost)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Base Labour Cost</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {formatCurrency(estimate.baseLabourCost)}
              </span>
            </div>
          </div>
        </div>

        <div className="glass-card flex flex-col justify-between rounded-2xl p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Additional &amp; Contingency
              </p>
              <span className="rounded-md bg-teal-500/15 px-2 py-0.5 text-[11px] font-semibold text-teal-700 dark:text-teal-300">
                Non-Base
              </span>
            </div>
            <p className="font-display mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(estimate.additionalExpensesTotal + estimate.contingencyAllowance)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Blended Total Rate: {formatCurrency(estimate.totalRatePerSqFt)} / sq. ft.
            </p>
          </div>

          <div className="mt-4 space-y-1.5 border-t border-slate-200/70 pt-3 text-xs dark:border-white/10">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Additional Expenses (19%)</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {formatCurrency(estimate.additionalExpensesTotal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">
                Contingency ({estimate.contingencyPercentage}%)
              </span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {formatCurrency(estimate.contingencyAllowance)}
              </span>
            </div>
          </div>
        </div>

        <div className="glass-card flex flex-col justify-between rounded-2xl border-amber-500/30 p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Total Est. vs Budget
              </p>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  STATUS_BADGE_MAP[budgetComparison.status]
                }`}
              >
                {budgetComparison.label}
              </span>
            </div>
            <p className="font-display mt-2 text-2xl font-bold text-amber-600 dark:text-amber-300">
              {formatCurrency(estimate.estimatedTotalCost)}
            </p>

            <dl className="mt-3 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Available Budget</dt>
                <dd className="font-bold text-slate-900 dark:text-white">
                  {formatCurrency(estimate.availableBudget)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">
                  {budgetComparison.differenceLabel}
                </dt>
                <dd
                  className={`font-bold ${
                    budgetComparison.status === 'exceeded'
                      ? 'text-rose-500'
                      : budgetComparison.status === 'within'
                      ? 'text-emerald-500'
                      : 'text-amber-500'
                  }`}
                >
                  {formatCurrency(budgetComparison.difference)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-4">
            <div className="mb-1 flex justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <span>Budget Utilization</span>
              <span>
                {estimate.availableBudget > 0
                  ? `${Math.round((estimate.estimatedTotalCost / estimate.availableBudget) * 100)}%`
                  : 'N/A'}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  BAR_COLOR_MAP[budgetComparison.status]
                }`}
                style={{ width: `${budgetUsagePct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section (Recharts) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="glass-card rounded-2xl p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Cost Composition (INR)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Share across base civil, additional expenses, and contingency
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={88}
                  paddingAngle={3}
                >
                  {pieData.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: 'rgba(255,255,255,0.12)',
                    borderRadius: '12px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
            {pieData.map((item, idx) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-xl border border-slate-200/70 px-3 py-2 dark:border-white/10"
              >
                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  />
                  {item.name}
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {formatCompactInr(item.value)}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="glass-card rounded-2xl p-6">
          <div className="mb-4">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Total Estimated Cost vs. Available Budget
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Financial envelope benchmark in INR
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 10, right: 12, left: 4, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={formatCompactInr}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={62}
                />
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: 'rgba(255,255,255,0.12)',
                    borderRadius: '12px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                  {comparisonData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Itemized Cost Breakdown + Progress Timeline */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="glass-card rounded-2xl p-6 xl:col-span-2">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-4 dark:border-white/10">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Itemized Cost Breakdown (INR)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Mutually exclusive components summing to {formatCurrency(estimate.estimatedTotalCost)}
              </p>
            </div>
            <span className="rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-700 dark:text-teal-300">
              Zero Double-Counting
            </span>
          </div>

          <div className="space-y-4">
            {breakdown.map((item) => (
              <div key={item.key} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <div className="min-w-0">
                    <span className="mr-2 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 uppercase dark:bg-white/10 dark:text-slate-300">
                      {item.group}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {item.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {item.percentage}%
                    </span>
                    <span className="min-w-[110px] text-right font-bold text-slate-900 dark:text-amber-300">
                      {formatCurrency(item.amount)}
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${Math.max(item.percentage, 2)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Progress Timeline */}
        <section className="glass-card rounded-2xl p-6">
          <div className="mb-5 flex items-center justify-between border-b border-slate-200/70 pb-4 dark:border-white/10">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Progress Timeline
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Status: {selectedProject.status}
              </p>
            </div>
            <ProgressRing
              progress={selectedProject.progress}
              status={selectedProject.status}
              size={48}
            />
          </div>

          <ol className="space-y-4">
            {phases.map((phase) => {
              const isDone = phase.status === 'Completed';
              const isActive = phase.status === 'In Progress';
              return (
                <li key={phase.id} className="flex gap-3">
                  <div className="mt-0.5 shrink-0">
                    {isDone ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    ) : isActive ? (
                      <Clock className="h-5 w-5 text-amber-400" />
                    ) : (
                      <CalendarCheck2 className="h-5 w-5 text-slate-400 dark:text-slate-500" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 border-b border-slate-200/60 pb-3 last:border-b-0 last:pb-0 dark:border-white/10">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-teal-600 uppercase dark:text-teal-300">
                        Phase 0{phase.id} • Wks {phase.startWeek}–{phase.endWeek}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {phase.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-semibold text-slate-900 dark:text-white">
                      {phase.title}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </div>
  );
}
