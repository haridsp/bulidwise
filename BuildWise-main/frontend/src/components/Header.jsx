import { Bot, Home, Layers, Menu, Moon, Plus, Sun } from 'lucide-react';
import { useTheme } from '../context/themeContextValue';

const TAB_TITLES = {
  overview: {
    title: 'Portfolio Dashboard',
    subtitle: 'Project KPIs, budget status, and quick planning actions',
  },
  'cost-estimation': {
    title: 'Project Detail & Cost Analysis',
    subtitle: 'Itemized INR breakdown, budget comparison charts, and timeline',
  },
  'resource-planning': {
    title: 'Resource & Fleet Planning',
    subtitle: 'Workforce staffing, machinery, and preliminary BOQ quantities',
  },
  'construction-schedule': {
    title: 'Construction Schedule',
    subtitle: 'Five-phase timeline and progress tracking',
  },
  'ai-assistant': {
    title: 'AI Assistant',
    subtitle: 'Project-aware feasibility, cost, and material Q&A',
  },
  reports: {
    title: 'Project Reports',
    subtitle: 'Printable individual construction statement in INR',
  },
};

export default function Header({
  activeTab,
  onOpenMenu,
  onGoHome,
  projects,
  selectedProjectId,
  onSelectProject,
  onNewProjectClick,
  onToggleChatDrawer,
  backendHealth,
}) {
  const { theme, toggleTheme } = useTheme();
  const current = TAB_TITLES[activeTab] || TAB_TITLES.overview;

  const renderHealthPill = () => {
    if (!backendHealth?.checked) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-100 px-2.5 py-1 text-[11px] font-medium text-stone-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
          <span className="h-2 w-2 animate-pulse rounded-full bg-stone-400" />
          <span className="hidden sm:inline">Checking API</span>
        </span>
      );
    }

    if (!backendHealth.reachable) {
      return (
        <span
          title="FastAPI backend unreachable on port 8000"
          className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
        >
          <span className="h-2 w-2 rounded-full bg-rose-500" />
          <span className="hidden sm:inline">API Offline</span>
        </span>
      );
    }

    if (!backendHealth.groq_configured) {
      return (
        <span
          title="SQLite API connected; GROQ_API_KEY not configured"
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
        >
          <span className="h-2 w-2 rounded-full bg-amber-500" />
          <span className="hidden sm:inline">API Online • Key Needed</span>
        </span>
      );
    }

    return (
      <span
        title={`Backend healthy • Model: ${backendHealth.model || 'Groq'}`}
        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
      >
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
        <span className="hidden sm:inline">API Online</span>
      </span>
    );
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#e4e1d8] bg-white/90 backdrop-blur-md dark:border-white/10 dark:bg-[#111621]/90">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMenu}
            className="inline-flex items-center justify-center rounded-xl border border-stone-200 bg-white p-2 text-[#141923] transition hover:bg-stone-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onGoHome}
            aria-label="Go to Home"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#141923] text-amber-400 lg:hidden"
          >
            <Layers className="h-4 w-4" />
          </button>

          <div>
            <h1 className="font-display text-base font-bold tracking-tight text-[#141923] dark:text-white sm:text-xl">
              {current.title}
            </h1>
            <p className="hidden text-xs text-stone-500 dark:text-slate-400 sm:block">
              {current.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          {renderHealthPill()}

          {projects.length > 0 && (
            <div className="hidden items-center gap-2 xl:flex">
              <label
                htmlFor="active-project-select"
                className="text-xs font-medium text-stone-500 dark:text-slate-400"
              >
                Active:
              </label>
              <select
                id="active-project-select"
                value={selectedProjectId}
                onChange={(e) => onSelectProject(Number(e.target.value))}
                className="max-w-[200px] rounded-xl border border-stone-200 bg-[#f6f5f0] px-3 py-1.5 text-xs font-semibold text-[#141923] focus:border-[#141923] focus:outline-none dark:border-white/10 dark:bg-slate-900 dark:text-white"
              >
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="button"
            onClick={onGoHome}
            title="Go to Home (3D Villa)"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-2.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <Home className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Home</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 transition hover:bg-stone-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 dark:border-white/10 dark:bg-white/5 dark:text-amber-300 dark:hover:bg-white/10"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleChatDrawer}
            aria-label="Toggle AI Assistant Panel"
            title="AI Assistant"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 text-xs font-semibold text-[#141923] transition hover:bg-stone-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <Bot className="h-4 w-4 text-teal-700 dark:text-teal-300" />
            <span className="hidden md:inline">Assistant</span>
          </button>

          <button
            type="button"
            onClick={onNewProjectClick}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#141923] px-3.5 text-xs font-semibold text-white transition hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New Project</span>
          </button>
        </div>
      </div>
    </header>
  );
}
