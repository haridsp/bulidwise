import { useEffect, useState } from 'react';
import { Layers, MapPin, Printer } from 'lucide-react';
import { fetchProjectById } from '../../services/projectsApi';
import {
  calculateCostEstimate,
  compareBudget,
  computeCostBreakdown,
  computeResourcePlan,
  estimateProjectMetrics,
  formatCurrency,
  formatNumber,
} from '../../utils/calculations';

const STATUS_BADGE = {
  within: 'bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300',
  exceeded: 'bg-rose-500/15 text-rose-700 ring-1 ring-rose-500/30 dark:text-rose-300',
  utilized: 'bg-amber-500/15 text-amber-700 ring-1 ring-amber-500/30 dark:text-amber-300',
};

const BAR_COLOR = {
  within: 'bg-emerald-500',
  exceeded: 'bg-rose-500',
  utilized: 'bg-amber-500',
};

export default function ReportsView({ projects, selectedProject, onSelectProject }) {
  const [dbProject, setDbProject] = useState(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState('');

  const activeId = selectedProject?.id ?? null;

  useEffect(() => {
    if (!activeId) return undefined;

    let active = true;
    fetchProjectById(activeId)
      .then((freshRecord) => {
        if (!active) return;
        setDbProject(freshRecord);
        setDetailError('');
      })
      .catch((err) => {
        if (!active) return;
        setDetailError(err?.message || `Unable to load report data for project #${activeId}.`);
      })
      .finally(() => {
        if (active) setIsLoadingDetail(false);
      });

    return () => {
      active = false;
    };
  }, [activeId]);

  const handleProjectChange = (nextId) => {
    setIsLoadingDetail(true);
    setDetailError('');
    onSelectProject(nextId);
  };

  if (!projects || projects.length === 0 || !selectedProject) {
    return (
      <div className="glass-card rounded-2xl p-10 text-center">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
          No Saved Projects Available
        </h2>
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
          Create a construction project first to generate an individual project report.
        </p>
      </div>
    );
  }

  const project =
    dbProject && Number(dbProject.id) === Number(selectedProject.id)
      ? dbProject
      : selectedProject;

  const hasValidSpecs =
    Number(project.area) > 0 &&
    Number(project.floors) >= 1 &&
    Boolean(project.buildingType);

  const estimate = calculateCostEstimate(project);
  const baseCost =
    Number(project.baseCost) > 0 ? Number(project.baseCost) : estimate.baseConstructionCost;
  const estimatedTotalCost =
    Number(project.estimatedTotalCost) > 0
      ? Number(project.estimatedTotalCost)
      : estimate.estimatedTotalCost;
  const additionalExpenses = Math.max(
    0,
    estimatedTotalCost - baseCost - estimate.contingencyAllowance
  );
  const availableBudget = Number(project.budget) || 0;

  const budgetComparison = compareBudget(estimatedTotalCost, availableBudget);
  const utilizationPct =
    availableBudget > 0 ? Math.round((estimatedTotalCost / availableBudget) * 100) : null;
  const cappedBarWidth = utilizationPct !== null ? Math.min(100, utilizationPct) : 100;

  const breakdown = computeCostBreakdown(project);
  const metrics = hasValidSpecs ? estimateProjectMetrics(project) : null;
  const resources = hasValidSpecs ? computeResourcePlan(project) : null;

  const totalCrew = resources
    ? resources.workforce.reduce((sum, item) => sum + item.count, 0)
    : null;

  const generatedDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="space-y-6">
      <div className="no-print glass-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <label
            htmlFor="report-project-select"
            className="text-xs font-bold tracking-wider text-slate-600 uppercase dark:text-slate-300"
          >
            Select Project:
          </label>
          <select
            id="report-project-select"
            value={project.id}
            onChange={(e) => handleProjectChange(Number(e.target.value))}
            className="min-w-[230px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-teal-500 focus:outline-none dark:border-white/10 dark:bg-slate-900 dark:text-white"
          >
            {projects.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} (#{item.id})
              </option>
            ))}
          </select>
          {isLoadingDetail && (
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Syncing SQLite3 record...
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-amber-400 sm:text-sm"
        >
          <Printer className="h-4 w-4" />
          <span>Print Report</span>
        </button>
      </div>

      {detailError && (
        <div
          role="alert"
          className="no-print rounded-2xl border border-rose-500/30 bg-rose-500/10 px-5 py-3 text-xs text-rose-700 dark:text-rose-200"
        >
          {detailError}
        </div>
      )}

      <article className="print-report space-y-6">
        <section className="glass-card rounded-2xl p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200/70 pb-5 dark:border-white/10 sm:flex-row sm:items-start">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-teal-500 text-slate-950">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-widest text-amber-500 uppercase">
                  BuildWise – Generative AI Construction Planning Platform
                </p>
                <h2 className="font-display mt-1 text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
                  Individual Construction Project Report
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Generated from SQLite3 Record • Report Date: {generatedDate}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <span className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-amber-300 dark:bg-white/10">
                Project ID: #{project.id}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  STATUS_BADGE[budgetComparison.status]
                }`}
              >
                {budgetComparison.label}
              </span>
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-white/5">
              <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Project Name
              </dt>
              <dd className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                {project.name}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-white/5">
              <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Building Type
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                {project.buildingType}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-white/5">
              <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Location
              </dt>
              <dd className="mt-1 flex items-center gap-1 text-sm font-semibold text-slate-900 dark:text-white">
                <MapPin className="h-4 w-4 text-teal-500" />
                <span>{project.location}</span>
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-white/5">
              <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Construction Area
              </dt>
              <dd className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                {formatNumber(project.area)} sq. ft.
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-white/5">
              <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Number of Floors
              </dt>
              <dd className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                {project.floors} Floor(s)
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-white/5">
              <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Estimated Duration
              </dt>
              <dd className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                {metrics ? `${metrics.estimatedMonths} Months` : 'N/A'}
              </dd>
            </div>
          </dl>
        </section>

        <section className="glass-card break-inside-avoid rounded-2xl p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-3 dark:border-white/10">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Cost Estimation &amp; Budget Analysis (INR)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Comparison of illustrative construction expenditure against available budget limit
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                STATUS_BADGE[budgetComparison.status]
              }`}
            >
              {budgetComparison.label}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-200/70 p-4 dark:border-white/10">
              <p className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
                Base Construction Cost
              </p>
              <p className="font-display mt-1.5 text-xl font-bold text-slate-900 dark:text-white">
                {formatCurrency(baseCost)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Base Rate: {formatCurrency(estimate.applicableBaseRatePerSqFt)} / sq. ft.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/70 p-4 dark:border-white/10">
              <p className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
                Additional Expenses
              </p>
              <p className="font-display mt-1.5 text-xl font-bold text-slate-900 dark:text-white">
                {formatCurrency(additionalExpenses)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Plus Contingency: {formatCurrency(estimate.contingencyAllowance)}
              </p>
            </div>

            <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4">
              <p className="text-xs font-semibold text-amber-700 uppercase dark:text-amber-300">
                Estimated Total Cost
              </p>
              <p className="font-display mt-1.5 text-xl font-bold text-slate-900 dark:text-amber-300">
                {formatCurrency(estimatedTotalCost)}
              </p>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                Base + Additional + Contingency
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/70 p-4 dark:border-white/10">
              <p className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
                Available Budget
              </p>
              <p className="font-display mt-1.5 text-xl font-bold text-slate-900 dark:text-white">
                {formatCurrency(availableBudget)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Project spending limit
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/70 p-4 dark:border-white/10">
              <p className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
                {budgetComparison.differenceLabel}
              </p>
              <p
                className={`font-display mt-1.5 text-xl font-bold ${
                  budgetComparison.status === 'exceeded'
                    ? 'text-rose-500'
                    : budgetComparison.status === 'within'
                    ? 'text-emerald-500'
                    : 'text-amber-500'
                }`}
              >
                {formatCurrency(budgetComparison.difference)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Status: {budgetComparison.label}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/70 p-4 dark:border-white/10">
              <p className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
                Budget Utilization
              </p>
              <p className="font-display mt-1.5 text-xl font-bold text-slate-900 dark:text-white">
                {utilizationPct !== null ? `${utilizationPct}%` : 'N/A'}
              </p>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                <div
                  className={`h-full rounded-full ${BAR_COLOR[budgetComparison.status]}`}
                  style={{ width: `${cappedBarWidth}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:border-white/10 dark:text-slate-400">
                  <th className="px-4 py-2.5">Cost Component</th>
                  <th className="px-4 py-2.5">Group</th>
                  <th className="px-4 py-2.5 text-right">Share</th>
                  <th className="px-4 py-2.5 text-right">Estimated Amount (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                {breakdown.map((item) => (
                  <tr key={item.key}>
                    <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">
                      {item.label}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-500 dark:text-slate-400">
                      {item.group}
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-300">
                      {item.percentage}%
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold text-slate-900 dark:text-amber-300">
                      {formatCurrency(item.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {resources && (
          <section className="glass-card break-inside-avoid rounded-2xl p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-3 dark:border-white/10">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Workforce, Material &amp; Equipment Requirements
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Preliminary resource plan for {project.name}
                </p>
              </div>
              {totalCrew !== null && (
                <span className="rounded-lg bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-700 dark:text-teal-300">
                  Total Crew: {totalCrew} Staff
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="rounded-xl border border-slate-200/70 p-4 dark:border-white/10">
                <h4 className="mb-3 text-xs font-bold tracking-wider text-slate-700 uppercase dark:text-slate-200">
                  Workforce
                </h4>
                <ul className="space-y-2.5 text-xs">
                  {resources.workforce.map((crew) => (
                    <li key={crew.role} className="flex justify-between gap-2">
                      <span className="text-slate-600 dark:text-slate-300">{crew.role}</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {crew.count} staff
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200/70 p-4 dark:border-white/10">
                <h4 className="mb-3 text-xs font-bold tracking-wider text-slate-700 uppercase dark:text-slate-200">
                  Materials
                </h4>
                <ul className="space-y-2.5 text-xs">
                  {resources.materials.map((mat) => (
                    <li key={mat.name} className="flex justify-between gap-2">
                      <span className="text-slate-600 dark:text-slate-300">{mat.name}</span>
                      <span className="shrink-0 font-bold text-slate-900 dark:text-white">
                        {mat.quantity}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200/70 p-4 dark:border-white/10">
                <h4 className="mb-3 text-xs font-bold tracking-wider text-slate-700 uppercase dark:text-slate-200">
                  Equipment
                </h4>
                <ul className="space-y-2.5 text-xs">
                  {resources.equipment.map((eq) => (
                    <li key={eq.name} className="flex justify-between gap-2">
                      <span className="text-slate-600 dark:text-slate-300">{eq.name}</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {eq.units}x • {eq.utilization}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
