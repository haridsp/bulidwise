import { Activity, Building2, CheckCircle2, IndianRupee } from 'lucide-react';
import { formatNumber } from '../../utils/calculations';
import RecentProjects from '../RecentProjects';
import StatCard from '../StatCard';

export default function OverviewView({
  projects,
  selectedProjectId,
  onCreateProject,
  onInspectProject,
  onEditProject,
  onCycleStatus,
  onDeleteProject,
}) {
  const totalProjects = projects.length;
  const totalBudget = projects.reduce((sum, p) => sum + (Number(p.budget) || 0), 0);
  const activeProjects = projects.filter((p) => p.status === 'Active').length;
  const completedProjects = projects.filter((p) => p.status === 'Completed').length;
  const totalArea = projects.reduce((sum, p) => sum + (Number(p.area) || 0), 0);

  return (
    <div className="space-y-6">
      <section aria-label="Dashboard KPIs">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Projects"
            rawValue={totalProjects}
            format="number"
            subtitle={`${formatNumber(totalArea)} total sq. ft.`}
            icon={Building2}
            accent="teal"
            badge="Portfolio"
          />
          <StatCard
            title="Total Budget"
            rawValue={totalBudget}
            format="currency"
            subtitle="Combined INR allocation"
            icon={IndianRupee}
            accent="amber"
            badge="INR"
          />
          <StatCard
            title="Active Builds"
            rawValue={activeProjects}
            format="number"
            subtitle="Currently in execution"
            icon={Activity}
            accent="sky"
            badge="Active"
          />
          <StatCard
            title="Completed"
            rawValue={completedProjects}
            format="number"
            subtitle="Handed over & verified"
            icon={CheckCircle2}
            accent="emerald"
            badge="Done"
          />
        </div>
      </section>

      <RecentProjects
        projects={projects}
        selectedProjectId={selectedProjectId}
        onInspectProject={onInspectProject}
        onEditProject={onEditProject}
        onCycleStatus={onCycleStatus}
        onDeleteProject={onDeleteProject}
        onCreateProject={onCreateProject}
      />
    </div>
  );
}
