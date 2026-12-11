import {
  Activity,
  Bot,
  CalendarClock,
  FileText,
  FolderKanban,
  HardHat,
  Home,
  IndianRupee,
  Layers,
  Plus,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Dashboard', icon: FolderKanban },
  { id: 'cost-estimation', label: 'Project Detail & Cost', icon: IndianRupee },
  { id: 'resource-planning', label: 'Resources & Fleet', icon: HardHat },
  { id: 'construction-schedule', label: 'Schedule & Timeline', icon: CalendarClock },
  { id: 'ai-assistant', label: 'AI Assistant', icon: Bot },
  { id: 'reports', label: 'Reports & Print', icon: FileText },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  onGoHome,
  onOpenCreateModal,
  isOpen,
  onClose,
  projectCount,
}) {
  const handleSelect = (tabId) => {
    onSelectTab(tabId);
    onClose();
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[#e4e1d8] bg-white text-[#141923] transition-transform duration-200 ease-out dark:border-white/10 dark:bg-[#111621] dark:text-slate-100 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-[#e4e1d8] px-5 py-4 dark:border-white/10">
          <button
            type="button"
            onClick={() => {
              onGoHome();
              onClose();
            }}
            className="flex items-center gap-3 text-left"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#141923] text-amber-400 dark:bg-amber-500 dark:text-slate-950">
              <Layers className="h-4.5 w-4.5" />
            </div>
            <div>
              <span className="font-display block text-base font-bold tracking-tight text-[#141923] dark:text-white">
                BuildWise
              </span>
              <span className="block text-[10px] font-medium tracking-wider text-stone-500 uppercase dark:text-slate-400">
                Construction Studio
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-stone-500 transition hover:bg-stone-100 hover:text-[#141923] dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick Create CTA */}
        <div className="px-4 pt-4">
          <button
            type="button"
            onClick={() => {
              onOpenCreateModal();
              onClose();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#141923] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
          >
            <Plus className="h-4 w-4" />
            <span>New Project</span>
          </button>
        </div>

        {/* Navigation Links */}
        <div className="px-4 pt-5 pb-2">
          <p className="px-2 text-[10px] font-semibold tracking-widest text-stone-400 uppercase dark:text-slate-500">
            Navigation
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Primary Navigation">
          <button
            type="button"
            onClick={() => {
              onGoHome();
              onClose();
            }}
            className="group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-stone-600 transition hover:bg-stone-100 hover:text-[#141923] dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-600 group-hover:text-[#141923] dark:bg-white/5 dark:text-slate-400 dark:group-hover:text-white">
              <Home className="h-4 w-4" />
            </span>
            <span className="flex-1 truncate">Home (3D Villa)</span>
          </button>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                  isActive
                    ? 'bg-[#141923] text-white dark:bg-white/10 dark:text-white'
                    : 'text-stone-600 hover:bg-stone-100 hover:text-[#141923] dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white'
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    isActive
                      ? 'bg-white/15 text-amber-400'
                      : 'bg-stone-100 text-stone-500 group-hover:text-[#141923] dark:bg-white/5 dark:text-slate-400 dark:group-hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="flex-1 truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Portfolio Summary */}
        <div className="border-t border-[#e4e1d8] p-4 dark:border-white/10">
          <div className="rounded-xl border border-[#e4e1d8] bg-[#f6f5f0] p-3.5 dark:border-white/10 dark:bg-white/5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-stone-500 dark:text-slate-400">Portfolio</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-teal-700 dark:text-teal-300">
                <Activity className="h-3.5 w-3.5" />
                {projectCount} {projectCount === 1 ? 'Project' : 'Projects'}
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-stone-500 dark:text-slate-400">
              SQLite3 storage &amp; Indian construction indices.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
