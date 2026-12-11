import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpDown, Eye, MapPin, Pencil, Search, Trash2 } from 'lucide-react';
import { formatCurrency, formatNumber } from '../utils/calculations';
import { getBuildingMeta } from '../utils/buildingIcons';
import { ProgressRing } from './ui/AnimatedPrimitives';

const STATUS_BADGE = {
  Active:
    'border border-teal-500/30 bg-teal-500/15 text-teal-700 dark:text-teal-300',
  Planning:
    'border border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300',
  Completed:
    'border border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
};

const BUDGET_CHIP = {
  'Within Budget':
    'bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300',
  'Budget Exceeded':
    'bg-rose-500/15 text-rose-700 ring-1 ring-rose-500/30 dark:text-rose-300',
  'Budget Fully Utilized':
    'bg-amber-500/15 text-amber-700 ring-1 ring-amber-500/30 dark:text-amber-300',
};

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'budget-desc', label: 'Budget: High to Low' },
  { value: 'budget-asc', label: 'Budget: Low to High' },
  { value: 'cost-desc', label: 'Est. Cost: High to Low' },
  { value: 'progress-desc', label: 'Progress: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
];

export default function RecentProjects({
  projects,
  selectedProjectId,
  onInspectProject,
  onEditProject,
  onCycleStatus,
  onDeleteProject,
  onCreateProject,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const filteredAndSortedProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = projects.filter((project) => {
      const matchesStatus = statusFilter === 'All' || project.status === statusFilter;
      const matchesQuery =
        !query ||
        project.name.toLowerCase().includes(query) ||
        project.location.toLowerCase().includes(query) ||
        project.buildingType.toLowerCase().includes(query);

      return matchesStatus && matchesQuery;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'budget-desc':
          return (Number(b.budget) || 0) - (Number(a.budget) || 0);
        case 'budget-asc':
          return (Number(a.budget) || 0) - (Number(b.budget) || 0);
        case 'cost-desc':
          return (Number(b.estimatedTotalCost) || 0) - (Number(a.estimatedTotalCost) || 0);
        case 'progress-desc':
          return (Number(b.progress) || 0) - (Number(a.progress) || 0);
        case 'name-asc':
          return (a.name || '').localeCompare(b.name || '');
        case 'newest':
        default:
          return (Number(b.id) || 0) - (Number(a.id) || 0);
      }
    });
  }, [projects, statusFilter, searchQuery, sortBy]);

  return (
    <section className="space-y-4">
      {/* Filter / Search / Sort Bar */}
      <div className="glass-card flex flex-col justify-between gap-4 rounded-2xl p-4 sm:p-5 lg:flex-row lg:items-center">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white sm:text-lg">
            Construction Portfolio
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Showing {filteredAndSortedProjects.length} of {projects.length} persisted projects
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search */}
          <div className="relative flex-1 sm:flex-none">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, city, type..."
              aria-label="Search projects"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-8.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-teal-400 sm:w-52"
            />
          </div>

          {/* Status Filter Pills */}
          <div
            className="flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-white/5"
            role="group"
            aria-label="Filter by project status"
          >
            {['All', 'Active', 'Planning', 'Completed'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  statusFilter === status
                    ? 'bg-slate-900 text-white shadow-xs dark:bg-amber-400 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Sort Select */}
          <div className="relative flex items-center">
            <ArrowUpDown className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort projects"
              className="rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-8 text-xs font-semibold text-slate-800 focus:border-teal-500 focus:outline-none dark:border-white/10 dark:bg-slate-900 dark:text-slate-200"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Empty State or Project Card Grid */}
      {filteredAndSortedProjects.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <p className="font-display text-base font-bold text-slate-900 dark:text-white">
            No matching projects found
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Adjust your search or status filter, or create a new construction plan.
          </p>
          {onCreateProject && (
            <button
              type="button"
              onClick={onCreateProject}
              className="mt-4 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
            >
              + Create Project
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredAndSortedProjects.map((project, index) => {
            const isSelected = Number(project.id) === Number(selectedProjectId);
            const { Icon: BuildingTypeIcon, badgeClass } = getBuildingMeta(project.buildingType);
            const budgetChipStyle =
              BUDGET_CHIP[project.budgetStatus] || BUDGET_CHIP['Within Budget'];

            return (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: Math.min(index * 0.04, 0.24) }}
                className={`glass-card group flex flex-col justify-between rounded-2xl p-5 transition duration-200 hover:-translate-y-1 ${
                  isSelected
                    ? 'ring-2 ring-teal-400/70'
                    : 'hover:border-teal-500/35'
                }`}
              >
                <div>
                  {/* Card Top: Building Icon + Title + Progress Ring */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${badgeClass}`}
                      >
                        <BuildingTypeIcon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500">
                            #{project.id}
                          </span>
                          <span className="truncate text-[11px] font-medium text-teal-600 dark:text-teal-300">
                            {project.buildingType}
                          </span>
                        </div>
                        <h4 className="font-display mt-0.5 truncate text-base font-bold text-slate-900 dark:text-white">
                          {project.name}
                        </h4>
                        <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500 dark:text-slate-400">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                          <span className="truncate">{project.location}</span>
                        </p>
                      </div>
                    </div>

                    <ProgressRing progress={project.progress} status={project.status} />
                  </div>

                  {/* Badges Row */}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onCycleStatus(project.id)}
                      title="Click to cycle status"
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition hover:opacity-80 ${
                        STATUS_BADGE[project.status] || STATUS_BADGE.Active
                      }`}
                    >
                      {project.status}
                    </button>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${budgetChipStyle}`}>
                      {project.budgetStatus || 'Within Budget'}
                    </span>
                  </div>

                  {/* Specs & Financials */}
                  <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl border border-slate-200/70 bg-slate-50/70 p-3 text-xs dark:border-white/10 dark:bg-white/5">
                    <div>
                      <span className="block text-[10px] font-medium text-slate-400 uppercase">
                        Area &amp; Floors
                      </span>
                      <span className="mt-0.5 block font-semibold text-slate-800 dark:text-slate-100">
                        {formatNumber(project.area)} sq. ft.
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {project.floors} Floor(s)
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] font-medium text-slate-400 uppercase">
                        Budget (INR)
                      </span>
                      <span className="mt-0.5 block font-bold text-slate-900 dark:text-amber-300">
                        {formatCurrency(project.budget)}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Est: {formatCurrency(project.estimatedTotalCost)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-4 flex items-center gap-2 border-t border-slate-200/70 pt-3.5 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => onInspectProject(project.id)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-white/10 dark:hover:bg-teal-500 dark:hover:text-slate-950"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Inspect Detail</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onEditProject(project)}
                    aria-label={`Edit ${project.name}`}
                    title="Edit project"
                    className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:border-amber-400 hover:text-amber-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-amber-400/50 dark:hover:text-amber-300"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteProject(project)}
                    aria-label={`Delete ${project.name}`}
                    title="Delete project"
                    className="inline-flex items-center justify-center rounded-xl border border-rose-500/25 bg-rose-500/10 p-2 text-rose-600 transition hover:bg-rose-600 hover:text-white dark:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </section>
  );
}
