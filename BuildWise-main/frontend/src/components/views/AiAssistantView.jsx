import {
  calculateCostEstimate,
  formatCurrency,
  formatNumber,
} from '../../utils/calculations';
import AiChatPanel from '../AiChatPanel';
import ProjectSelectorBar from '../ProjectSelectorBar';

export default function AiAssistantView({
  projects,
  selectedProject,
  onSelectProject,
  chatProps,
}) {
  const estimate = selectedProject ? calculateCostEstimate(selectedProject) : null;

  return (
    <div className="space-y-6">
      {selectedProject && (
        <ProjectSelectorBar
          projects={projects}
          selectedProject={selectedProject}
          onSelectProject={onSelectProject}
        />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="glass-card overflow-hidden rounded-2xl lg:col-span-2">
          <AiChatPanel {...chatProps} selectedProject={selectedProject} />
        </section>

        {/* Active Context Snapshot Sidebar */}
        <aside className="glass-card flex flex-col justify-between rounded-2xl p-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-100 px-3 py-1 text-[11px] font-semibold tracking-wider text-stone-700 uppercase dark:border-white/10 dark:bg-white/10 dark:text-amber-300">
              Live Project Context
            </span>

            <h3 className="font-display mt-4 text-base font-bold text-[#141923] dark:text-white">
              Context Snapshot
            </h3>
            <p className="mt-1 text-xs text-stone-500 dark:text-slate-400">
              Automatically sent as <code>project_context</code> with every prompt.
            </p>

            {selectedProject && estimate ? (
              <dl className="mt-5 space-y-2.5 border-t border-stone-200 pt-4 text-xs dark:border-white/10">
                <div className="flex justify-between gap-2">
                  <dt className="text-stone-500 dark:text-slate-400">Project</dt>
                  <dd className="text-right font-semibold text-[#141923] dark:text-white">
                    {selectedProject.name}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-stone-500 dark:text-slate-400">Type</dt>
                  <dd className="text-right font-semibold text-[#141923] dark:text-white">
                    {selectedProject.buildingType}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-stone-500 dark:text-slate-400">Location</dt>
                  <dd className="text-right font-semibold text-[#141923] dark:text-white">
                    {selectedProject.location}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-stone-500 dark:text-slate-400">Area &amp; Floors</dt>
                  <dd className="font-semibold text-[#141923] dark:text-white">
                    {formatNumber(selectedProject.area)} sq. ft. • {selectedProject.floors}F
                  </dd>
                </div>
                <div className="flex justify-between gap-2 border-t border-stone-200 pt-2.5 dark:border-white/10">
                  <dt className="text-stone-500 dark:text-slate-400">Base Cost</dt>
                  <dd className="font-semibold text-[#141923] dark:text-white">
                    {formatCurrency(estimate.baseConstructionCost)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-stone-500 dark:text-slate-400">Est. Total Cost</dt>
                  <dd className="font-bold text-amber-700 dark:text-amber-300">
                    {formatCurrency(estimate.estimatedTotalCost)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-stone-500 dark:text-slate-400">Available Budget</dt>
                  <dd className="font-semibold text-[#141923] dark:text-white">
                    {formatCurrency(selectedProject.budget)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-stone-500 dark:text-slate-400">Budget Status</dt>
                  <dd className="font-semibold text-teal-700 dark:text-teal-300">
                    {estimate.budgetComparison.label}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-4 text-xs text-stone-500 dark:text-slate-400">
                No project selected. General conversation works normally.
              </p>
            )}
          </div>

          <div className="mt-6 rounded-xl border border-stone-200 bg-[#f6f5f0] p-3.5 text-[11px] leading-relaxed text-stone-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
            Session history sends up to 30 recent turns cleanly to <code>/api/chat</code>.
          </div>
        </aside>
      </div>
    </div>
  );
}
