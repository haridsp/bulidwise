import { Bot, Layers, Plus } from 'lucide-react';

export default function WelcomeBanner({ onCreateProject, onOpenAi }) {
  return (
    <section className="blueprint-grid relative overflow-hidden rounded-2xl border border-teal-500/20 bg-gradient-to-br from-[#071122] via-[#0c1b36] to-[#0b2538] p-6 text-white shadow-xl sm:p-8">
      <div className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-amber-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 h-60 w-60 rounded-full bg-teal-400/15 blur-3xl" />

      <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 backdrop-blur-md">
            <Layers className="h-4 w-4 text-amber-400" />
            <span className="font-display text-xs font-bold tracking-wide text-white">
              Build<span className="text-amber-400">Wise</span> Workspace
            </span>
            <span className="rounded-full bg-teal-400/20 px-2 py-0.5 text-[10px] font-bold tracking-wider text-teal-200 uppercase">
              INR Ready
            </span>
          </div>

          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Generative AI Construction Planning &amp; Cost Intelligence
          </h2>

          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            Model multi-storey Indian developments, track live budget status against INR limits,
            simulate phase timelines, and consult your Groq AI engineer on every project.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
          <button
            type="button"
            onClick={onCreateProject}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:-translate-y-0.5 hover:bg-amber-300"
          >
            <Plus className="h-4 w-4" />
            <span>Create Project</span>
          </button>

          <button
            type="button"
            onClick={onOpenAi}
            className="inline-flex items-center gap-2 rounded-xl border border-teal-400/35 bg-teal-500/15 px-4 py-2.5 text-sm font-semibold text-teal-200 backdrop-blur-md transition hover:bg-teal-500/25"
          >
            <Bot className="h-4 w-4 text-teal-300" />
            <span>Ask AI Assistant</span>
          </button>
        </div>
      </div>
    </section>
  );
}
