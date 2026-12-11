import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  Compass,
  HardHat,
  IndianRupee,
  Layers,
  Plus,
  Ruler,
} from 'lucide-react';
import IntroFallback from './IntroFallback';

const LazyVillaScene3D = lazy(() => import('./IntroScene3D'));

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function shouldUseStaticFallback() {
  if (typeof window === 'undefined') return true;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;

  const isNarrowMobile = window.innerWidth < 768;
  const lowCores =
    typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2;
  const lowMemory =
    typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2;

  if (isNarrowMobile || lowCores || lowMemory) return true;

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true });
    return !gl;
  } catch {
    return true;
  }
}

const FEATURES = [
  {
    icon: IndianRupee,
    title: 'INR Cost Estimation',
    desc: 'City-indexed base material & labour rates across 7 building typologies with non-overlapping contingency.',
  },
  {
    icon: HardHat,
    title: 'Material & Crew BOQ',
    desc: 'Preliminary concrete, TMT steel, cement, and site workforce estimates scaled by floor count.',
  },
  {
    icon: CalendarClock,
    title: 'Phase Gantt Schedule',
    desc: 'Five-stage construction timeline with live progress tracking saved directly to SQLite3.',
  },
  {
    icon: Compass,
    title: 'Project Feasibility Advisor',
    desc: 'Context-aware Groq assistant that evaluates budget variances and material trade-offs.',
  },
];

const VILLA_STAGES = [
  { threshold: 0, label: '01 • Site Plinth & Pool' },
  { threshold: 0.25, label: '02 • Ground Pavilion & Pergola' },
  { threshold: 0.52, label: '03 • Cantilevered Upper Suite' },
  { threshold: 0.78, label: '04 • Roof Canopy & Landscape' },
];

export default function IntroPage({ onEnterDashboard, onNewProject }) {
  const [useFallback] = useState(() => shouldUseStaticFallback());
  const [scrollPct, setScrollPct] = useState(0);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      scrollProgressRef.current = progress;
      setScrollPct(Math.round(progress * 100));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const currentStage =
    [...VILLA_STAGES].reverse().find((s) => scrollPct / 100 >= s.threshold) || VILLA_STAGES[0];

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f5f0] text-[#141923]">
      {/* Home Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[#e4e1d8] bg-[#f6f5f0]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#141923] text-amber-400">
              <Layers className="h-4.5 w-4.5" />
            </div>
            <div>
              <span className="font-display block text-base font-bold tracking-tight text-[#141923]">
                BuildWise
              </span>
              <span className="block text-[10px] font-medium tracking-wider text-stone-500 uppercase">
                Construction Studio
              </span>
            </div>
          </button>

          <nav className="hidden items-center gap-7 text-sm font-medium text-stone-600 md:flex">
            <button
              type="button"
              onClick={() => scrollToSection('home')}
              className="transition hover:text-[#141923]"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="transition hover:text-[#141923]"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('design')}
              className="transition hover:text-[#141923]"
            >
              Design
            </button>
            <button
              type="button"
              onClick={onEnterDashboard}
              className="transition hover:text-[#141923]"
            >
              Projects
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            {onNewProject && (
              <button
                type="button"
                onClick={onNewProject}
                className="hidden items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#141923] transition hover:border-stone-400 hover:bg-stone-50 sm:inline-flex"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Design Project</span>
              </button>
            )}
            <button
              type="button"
              onClick={onEnterDashboard}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#141923] px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 sm:text-sm"
            >
              <span>Open Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Editorial + Sticky Scroll-Driven 3D Villa */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12">
        {/* Left Column: Scrollable Architectural Chapters */}
        <div className="space-y-24 px-5 py-12 sm:px-8 lg:col-span-5 lg:py-16">
          {/* Chapter 1: Home Hero */}
          <section id="home" className="min-h-[65vh] space-y-6 pt-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-3 py-1 text-[11px] font-semibold tracking-wider text-stone-700 uppercase">
              Architectural Planning Platform
            </span>

            <h1 className="font-display text-4xl font-bold tracking-tight text-[#141923] sm:text-5xl">
              Plan smarter. Build with real Indian cost clarity.
            </h1>

            <p className="text-base leading-relaxed text-stone-600">
              BuildWise pairs structural feasibility modeling with Indian INR city rate indices,
              workforce &amp; material planning, and milestone tracking in one workspace. Scroll
              to assemble the 3D villa model stage by stage.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onEnterDashboard}
                className="inline-flex items-center gap-2 rounded-xl bg-[#141923] px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <span>Open Workspace</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('features')}
                className="rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-[#141923] transition hover:bg-stone-50"
              >
                Explore Features
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-stone-200 pt-6 text-xs">
              <div>
                <p className="font-display text-lg font-bold text-[#141923]">7 Types</p>
                <p className="text-stone-500">Building indices</p>
              </div>
              <div>
                <p className="font-display text-lg font-bold text-[#141923]">INR ₹</p>
                <p className="text-stone-500">City multipliers</p>
              </div>
              <div>
                <p className="font-display text-lg font-bold text-[#141923]">1–200</p>
                <p className="text-stone-500">Floors supported</p>
              </div>
            </div>
          </section>

          {/* Chapter 2: Features */}
          <section id="features" className="min-h-[70vh] space-y-6 scroll-mt-24 pt-6">
            <div>
              <p className="text-xs font-semibold tracking-widest text-amber-700 uppercase">
                Core Features
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold text-[#141923] sm:text-3xl">
                Built for civil engineers &amp; project planners
              </h2>
              <p className="mt-2 text-sm text-stone-600">
                Every calculation runs consistently between the client preview and SQLite3 backend.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="rounded-2xl border border-[#e4e1d8] bg-white p-4.5 shadow-2xs transition hover:border-stone-300"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-[#141923]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-sm font-bold text-[#141923]">
                          {feat.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-stone-600">{feat.desc}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Chapter 3: Design Architecture */}
          <section id="design" className="min-h-[65vh] space-y-6 scroll-mt-24 pt-6 pb-16">
            <div>
              <p className="text-xs font-semibold tracking-widest text-teal-700 uppercase">
                Design &amp; Structural Specs
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold text-[#141923] sm:text-3xl">
                Modern Villa Reference Envelope
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                As you scroll through this section, the 3D villa completes its cantilevered upper
                suite, overhanging timber roof soffit, and courtyard landscaping.
              </p>
            </div>

            <div className="rounded-2xl border border-[#e4e1d8] bg-white p-5">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-stone-500 uppercase">
                <Ruler className="h-4 w-4 text-amber-700" />
                <span>Reference Villa Parameters</span>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-4 text-xs">
                <div className="border-t border-stone-100 pt-3">
                  <dt className="text-stone-500">Typology</dt>
                  <dd className="mt-0.5 font-semibold text-[#141923]">Residential Villa</dd>
                </div>
                <div className="border-t border-stone-100 pt-3">
                  <dt className="text-stone-500">Built-up Area</dt>
                  <dd className="mt-0.5 font-semibold text-[#141923]">3,600 sq. ft.</dd>
                </div>
                <div className="border-t border-stone-100 pt-3">
                  <dt className="text-stone-500">Structure</dt>
                  <dd className="mt-0.5 font-semibold text-[#141923]">G + 1 Cantilevered RCC</dd>
                </div>
                <div className="border-t border-stone-100 pt-3">
                  <dt className="text-stone-500">Budget Reserve</dt>
                  <dd className="mt-0.5 font-semibold text-[#141923]">5% Contingency</dd>
                </div>
              </dl>

              <div className="mt-5 flex flex-wrap gap-3 border-t border-stone-100 pt-4">
                <button
                  type="button"
                  onClick={onEnterDashboard}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-amber-700"
                >
                  <span>Go to Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                {onNewProject && (
                  <button
                    type="button"
                    onClick={onNewProject}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-xs font-semibold text-[#141923] transition hover:bg-stone-100"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Start New Project</span>
                  </button>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Sticky Scroll-Driven 3D Villa Stage */}
        <div className="relative h-[420px] px-5 pb-10 sm:px-8 lg:sticky lg:top-16 lg:col-span-7 lg:h-[calc(100vh-4rem)] lg:py-8 lg:pl-2">
          <div className="relative h-full w-full overflow-hidden rounded-3xl border border-[#e4e1d8] bg-[#f2f0e9] shadow-sm">
            {useFallback ? (
              <IntroFallback />
            ) : (
              <WebGLErrorBoundary fallback={<IntroFallback />}>
                <Suspense fallback={<IntroFallback />}>
                  <LazyVillaScene3D scrollProgressRef={scrollProgressRef} />
                </Suspense>
              </WebGLErrorBoundary>
            )}

            {/* Subtle Architectural Overlay Status */}
            <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-2">
              <div className="rounded-xl border border-stone-300/80 bg-white/90 px-3.5 py-2 text-xs font-semibold text-[#141923] shadow-xs backdrop-blur-md">
                {currentStage.label}
              </div>
              <div className="rounded-xl border border-stone-300/80 bg-white/90 px-3 py-2 text-[11px] font-medium text-stone-600 shadow-xs backdrop-blur-md">
                Scroll Assembly: <strong className="text-[#141923]">{scrollPct}%</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
