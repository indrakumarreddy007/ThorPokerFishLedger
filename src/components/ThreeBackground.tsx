/**
 * Thor Poker Fish Ledger — animated background.
 *
 * The original implementation used @react-three/fiber to render floating poker
 * chips. That library hooks into React internals (ReactCurrentOwner) which
 * were removed in React 19, causing the app to fail to mount.
 *
 * Rather than carry a 1MB+ Three.js dependency for a decorative backdrop, we
 * now render a pure-CSS animated gradient that feels alive without touching
 * WebGL. The look closely matches the original "premium dark" vibe and works
 * everywhere, including phones, low-power devices, and reduced-motion users.
 */
import React from 'react';

export default function ThreeBackground() {
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  return (
    <div
      aria-hidden
      className="fixed inset-0 -z-10 bg-[#050505] pointer-events-none overflow-hidden"
    >
      {/* Static radial wash — guaranteed visible even without animation. */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 12%, rgba(99,102,241,0.20), transparent 55%),' +
            'radial-gradient(circle at 82% 78%, rgba(168,85,247,0.16), transparent 60%),' +
            'radial-gradient(circle at 50% 50%, rgba(16,185,129,0.06), transparent 65%)',
        }}
      />

      {/* Slow drifting orbs — disabled when the user prefers reduced motion. */}
      {!reducedMotion && (
        <>
          <span className="orb orb-a" />
          <span className="orb orb-b" />
          <span className="orb orb-c" />
        </>
      )}

      {/* Subtle vignette so card content stays readable. */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#050505]/40 to-[#050505]/90" />

      <style>{`
        .orb {
          position: absolute;
          width: 38rem;
          height: 38rem;
          border-radius: 9999px;
          filter: blur(80px);
          opacity: 0.45;
          will-change: transform;
        }
        .orb-a { background: #4f46e5; top: -10%; left: -10%; animation: drift1 22s ease-in-out infinite; }
        .orb-b { background: #a855f7; bottom: -15%; right: -10%; animation: drift2 28s ease-in-out infinite; }
        .orb-c { background: #10b981; top: 40%; left: 60%; opacity: 0.18; animation: drift3 34s ease-in-out infinite; }
        @keyframes drift1 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(8vw, 6vh) scale(1.1); } }
        @keyframes drift2 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-6vw,-4vh) scale(0.95); } }
        @keyframes drift3 { 0%,100% { transform: translate(0,0); } 50% { transform: translate(-4vw, 5vh); } }
      `}</style>
    </div>
  );
}
