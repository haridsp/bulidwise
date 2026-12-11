import { useEffect, useRef, useState } from 'react';
import {
  estimateProjectMetrics,
  generateSchedulePhases,
} from '../../utils/calculations';
import ProjectSelectorBar from '../ProjectSelectorBar';

const PHASE_BADGE = {
  Completed: 'bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300',
  'In Progress': 'bg-amber-500/15 text-amber-700 ring-1 ring-amber-500/30 dark:text-amber-300',
  Pending: 'bg-slate-500/15 text-slate-600 ring-1 ring-slate-500/20 dark:text-slate-300',
};

const PHASE_BAR = {
  Completed: 'bg-emerald-500',
  'In Progress': 'bg-amber-400',
  Pending: 'bg-teal-500',
};

export default function ScheduleView({
  projects,
  selectedProject,
  onSelectProject,
  onUpdateProgress,
}) {
  const [draftProgress, setDraftProgress] = useState(null);
  const saveTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [selectedProject?.id]);

  if (!selectedProject) {
    return (
      <div className="glass-card rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
        Create a project first to generate a construction schedule.
      </div>
    );
  }

  const displayedProgress =
    draftProgress && Number(draftProgress.projectId) === Number(selectedProject.id)
      ? draftProgress.value
      : selectedProject.progress;
  const projectWithDraft = { ...selectedProject, progress: displayedProgress };
  const phases = generateSchedulePhases(projectWithDraft);
  const { estimatedMonths } = estimateProjectMetrics(projectWithDraft);

  const handleSliderChange = (nextVal) => {
    setDraftProgress({ projectId: selectedProject.id, value: nextVal });
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      onUpdateProgress(selectedProject.id, nextVal);
    }, 300);
  };

  return (
    <div className="space-y-6">
      <ProjectSelectorBar
        projects={projects}
        selectedProject={selectedProject}
        onSelectProject={onSelectProject}
      />

      <section className="glass-card rounded-2xl p-6">
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200/70 pb-4 dark:border-white/10 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Construction Timeline ({estimatedMonths} Months / {estimatedMonths * 4} Weeks)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Adjust overall completion progress to update phases and persist to SQLite3
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 dark:border-white/10 dark:bg-white/5">
            <label
              htmlFor="progress-slider"
              className="text-xs font-bold text-slate-800 dark:text-amber-300"
            >
              Progress: {displayedProgress}%
            </label>
            <input
              id="progress-slider"
              type="range"
              min="0"
              max="100"
              value={displayedProgress}
              onChange={(e) => handleSliderChange(Number(e.target.value))}
              className="w-28 accent-amber-400"
            />
          </div>
        </div>

        <div className="space-y-4">
          {phases.map((phase) => (
            <div
              key={phase.id}
              className="space-y-2.5 rounded-xl border border-slate-200/70 bg-slate-50/50 p-4 dark:border-white/10 dark:bg-white/[0.03]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold tracking-wider text-teal-600 uppercase dark:text-teal-300">
                    Phase 0{phase.id} • {phase.team}
                  </span>
                  <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {phase.title}
                  </h4>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Weeks {phase.startWeek}–{phase.endWeek} ({phase.durationWeeks} wks)
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      PHASE_BADGE[phase.status]
                    }`}
                  >
                    {phase.status}
                  </span>
                </div>
              </div>

              <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                <div
                  className={`absolute top-0 h-full rounded-full transition-all duration-300 ${
                    PHASE_BAR[phase.status]
                  }`}
                  style={{
                    left: `${phase.leftPct}%`,
                    width: `${phase.widthPct}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
