"use client";

/**
 * BackgroundPattern — purely decorative.
 * Performance notes:
 * - Orbs use `will-change: transform` via CSS to promote to their own GPU layer.
 * - On mobile (<640px), `.bg-pattern-orb` is hidden via CSS to avoid costly repaints.
 * - Floating currency symbols use `animation-fill-mode: both` to reduce GC pressure.
 * - `contain: strict` on the wrapper stops layout thrash from affecting the rest of the page.
 */
export default function BackgroundPattern() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ contain: "strict" }}
    >
      {/* Dot grid mask — rendered as CSS background on body, not here */}
      <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(212,168,67,0.12)_1px,transparent_1px)] [background-size:40px_40px] [mask-image:radial-gradient(ellipse_100%_100%_at_50%_50%,black_20%,transparent_80%)] [-webkit-mask-image:radial-gradient(ellipse_100%_100%_at_50%_50%,black_20%,transparent_80%)]" />

      {/* ── Ambient orbs (hidden on mobile via .bg-pattern-orb) ── */}
      <div className="bg-pattern-orb absolute left-[78%] top-[8%] h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(212,168,67,0.07) 0%, transparent 70%)",
          filter: "blur(80px)",
          willChange: "transform",
          animation: "driftOrb 14s ease-in-out infinite alternate",
        }}
      />
      <div className="bg-pattern-orb absolute left-[5%] top-[55%] h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(59,130,246,0.055) 0%, transparent 70%)",
          filter: "blur(80px)",
          willChange: "transform",
          animation: "driftOrb 18s ease-in-out 3s infinite alternate",
        }}
      />
      <div className="bg-pattern-orb absolute left-[60%] top-[78%] h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(139,92,246,0.05) 0%, transparent 70%)",
          filter: "blur(80px)",
          willChange: "transform",
          animation: "driftOrb 16s ease-in-out 6s infinite alternate",
        }}
      />

      {/* ── Horizontal scan lines ── */}
      {[
        { top: "15%", dur: "4s", del: "0s" },
        { top: "38%", dur: "5s", del: "0.8s" },
        { top: "62%", dur: "6s", del: "1.6s" },
        { top: "84%", dur: "7s", del: "2.4s" },
      ].map(({ top, dur, del }) => (
        <div
          key={top}
          className="absolute left-0 right-0 h-px"
          style={{
            top,
            background: "linear-gradient(to right, transparent 5%, rgba(212,168,67,0.06) 50%, transparent 95%)",
            animation: `linePulse ${dur} ease-in-out ${del} infinite`,
          }}
        />
      ))}

      {/* ── Floating currency symbols — hidden on mobile ── */}
      {[
        { sym: "$",  left: "6%",  color: "#3B82F6", dur: "22s", del: "0s",  size: "clamp(28px,4vw,48px)" },
        { sym: "€",  left: "15%", color: "#9a9a9a", dur: "28s", del: "5s",  size: "clamp(28px,4vw,48px)" },
        { sym: "£",  left: "28%", color: "#D4A843", dur: "20s", del: "11s", size: "clamp(28px,4vw,48px)" },
        { sym: "¥",  left: "42%", color: "#9a9a9a", dur: "25s", del: "3s",  size: "clamp(24px,3vw,40px)" },
        { sym: "↑",  left: "58%", color: "#10B981", dur: "18s", del: "8s",  size: "clamp(24px,3vw,40px)" },
        { sym: "%",  left: "70%", color: "#9a9a9a", dur: "30s", del: "2s",  size: "clamp(24px,3vw,40px)" },
        { sym: "₽",  left: "82%", color: "#D4A843", dur: "23s", del: "14s", size: "clamp(24px,3vw,40px)" },
        { sym: "↓",  left: "92%", color: "#EF4444", dur: "26s", del: "7s",  size: "clamp(24px,3vw,40px)" },
      ].map(({ sym, left, color, dur, del, size }) => (
        <span
          key={`${sym}-${left}`}
          className="bg-pattern-orb pointer-events-none absolute -bottom-12 select-none font-bold"
          style={{
            left,
            color,
            fontSize: size,
            opacity: 0.065,
            animation: `floatSymbol ${dur} linear ${del} infinite`,
            animationFillMode: "both",
          }}
        >
          {sym}
        </span>
      ))}
    </div>
  );
}
