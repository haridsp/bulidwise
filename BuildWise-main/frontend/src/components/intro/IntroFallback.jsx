/**
 * Clean light-theme architectural villa fallback when WebGL is unavailable,
 * on mobile/low-power devices, or when prefers-reduced-motion is set.
 */
export default function IntroFallback() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#f2f0e9]">
      <div className="blueprint-grid absolute inset-0 opacity-70" />
      <svg
        viewBox="0 0 640 420"
        className="relative z-10 h-auto w-full max-w-xl px-6"
        aria-hidden="true"
      >
        {/* Ground shadow & plinth */}
        <rect x="70" y="325" width="500" height="18" rx="4" fill="#d6d3cb" />
        <rect x="95" y="312" width="450" height="15" rx="3" fill="#e7e5df" stroke="#c7c3b8" />

        {/* Pool reflection */}
        <rect x="115" y="316" width="130" height="8" rx="2" fill="#0e7490" opacity="0.45" />

        {/* Ground floor pavilion */}
        <rect x="180" y="218" width="320" height="94" rx="2" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <rect x="200" y="232" width="115" height="78" fill="#0f766e" opacity="0.18" stroke="#0f766e" strokeWidth="1.2" />
        <rect x="335" y="232" width="90" height="78" fill="#0f766e" opacity="0.18" stroke="#0f766e" strokeWidth="1.2" />

        {/* Timber pergola */}
        <rect x="125" y="212" width="110" height="8" rx="2" fill="#b45309" />
        <line x1="138" y1="220" x2="138" y2="312" stroke="#92400e" strokeWidth="4" />

        {/* Cantilevered upper suite */}
        <rect x="220" y="136" width="295" height="80" rx="2" fill="#fafaf9" stroke="#94a3b8" strokeWidth="1.5" />
        <rect x="242" y="148" width="145" height="52" fill="#0f766e" opacity="0.22" stroke="#0f766e" strokeWidth="1.2" />
        <rect x="405" y="148" width="88" height="52" fill="#d97706" opacity="0.18" stroke="#b45309" strokeWidth="1.2" />

        {/* Flat architectural roof */}
        <rect x="202" y="122" width="332" height="14" rx="2" fill="#1e293b" />
        <rect x="208" y="134" width="320" height="4" fill="#b45309" />

        {/* Courtyard tree */}
        <line x1="528" y1="262" x2="528" y2="312" stroke="#78350f" strokeWidth="4" />
        <circle cx="528" cy="245" r="24" fill="#4d7c0f" opacity="0.75" />
      </svg>
    </div>
  );
}
