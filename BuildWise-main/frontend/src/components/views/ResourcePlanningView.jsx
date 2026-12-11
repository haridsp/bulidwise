import { computeResourcePlan } from '../../utils/calculations';
import ProjectSelectorBar from '../ProjectSelectorBar';

export default function ResourcePlanningView({ projects, selectedProject, onSelectProject }) {
  if (!selectedProject) {
    return (
      <div className="glass-card rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
        Create a project first to view resource allocation.
      </div>
    );
  }

  const plan = computeResourcePlan(selectedProject);
  const totalCrew = plan.workforce.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="space-y-6">
      <ProjectSelectorBar
        projects={projects}
        selectedProject={selectedProject}
        onSelectProject={onSelectProject}
      />

      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-5 py-3.5 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
        <strong className="font-semibold">Preliminary Planning Assumptions:</strong>{' '}
        {plan.assumptionsNote}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="glass-card rounded-2xl p-6">
          <div className="mb-5 flex items-center justify-between border-b border-slate-200/70 pb-4 dark:border-white/10">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Workforce Deployment
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Estimated site personnel scaled by area, type, and floors
              </p>
            </div>
            <span className="rounded-xl bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-700 ring-1 ring-amber-500/30 dark:text-amber-300">
              {totalCrew} Total Crew
            </span>
          </div>

          <div className="space-y-4">
            {plan.workforce.map((crew) => (
              <div
                key={crew.role}
                className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-white/5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {crew.role}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{crew.shift}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {crew.count}
                    </span>
                    <span className="ml-1 text-xs text-slate-500 dark:text-slate-400">staff</span>
                  </div>
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                    <div
                      className="h-full rounded-full bg-teal-500"
                      style={{ width: `${crew.allocation}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    {crew.allocation}% Util.
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="space-y-6">
          <section className="glass-card rounded-2xl p-6">
            <div className="mb-4 border-b border-slate-200/70 pb-3 dark:border-white/10">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Preliminary Material Quantities
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Computed from floor area, building type, and floor multiplier
              </p>
            </div>

            <div className="divide-y divide-slate-200/70 dark:divide-white/10">
              {plan.materials.map((mat) => (
                <div key={mat.name} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {mat.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{mat.basis}</p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-teal-500/15 px-2.5 py-1 text-xs font-bold text-teal-700 dark:text-teal-300">
                    {mat.quantity}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="glass-card rounded-2xl p-6">
            <div className="mb-4 border-b border-slate-200/70 pb-3 dark:border-white/10">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Machinery &amp; Equipment Fleet
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Recommended site equipment allocation
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {plan.equipment.map((eq) => (
                <div
                  key={eq.name}
                  className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-white/5"
                >
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">{eq.name}</p>
                  <p className="font-display mt-2 text-xl font-bold text-amber-500 dark:text-amber-300">
                    {eq.units}x
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    {eq.utilization}% Utilization
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
