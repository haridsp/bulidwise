import { MapPin } from 'lucide-react';
import { formatCurrency, formatNumber } from '../utils/calculations';
import { getBuildingMeta } from '../utils/buildingIcons';

export default function ProjectSelectorBar({
  projects,
  selectedProject,
  onSelectProject,
  actions = null,
}) {
  if (!selectedProject) return null;

  const { Icon, badgeClass } = getBuildingMeta(selectedProject.buildingType);

  return (
    <div className="glass-card flex flex-col justify-between gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:px-6">
      <div className="flex items-start gap-3.5">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${badgeClass}`}>
          <Icon className="h-5 w-5" />
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-amber-400 dark:bg-white/10">
              #{selectedProject.id}
            </span>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {selectedProject.name}
            </h2>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-teal-500" />
              {selectedProject.location}
            </span>
            <span>•</span>
            <span>{selectedProject.buildingType}</span>
            <span>•</span>
            <span>{formatNumber(selectedProject.area)} sq. ft.</span>
            <span>•</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Budget: {formatCurrency(selectedProject.budget)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-2">
          <label
            htmlFor="view-project-select"
            className="text-xs font-medium text-slate-500 dark:text-slate-400"
          >
            Project:
          </label>
          <select
            id="view-project-select"
            value={selectedProject.id}
            onChange={(e) => onSelectProject(Number(e.target.value))}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-teal-500 focus:outline-none dark:border-white/10 dark:bg-slate-900 dark:text-white"
          >
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>
        {actions}
      </div>
    </div>
  );
}
