"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { money, shortDate } from "@/lib/format";
import { useCopy } from "@/lib/i18n";
import { braid } from "@/lib/market/braid";
import type { DayPoint, Karat } from "@/types/market";

/** A month of gold, drawn the way a banknote is engraved. Move over it, or use the arrow keys, to read a day. */
export default function BraidChart({ points, karat }: { points: DayPoint[]; karat: Karat }) {
  const { lang, c } = useCopy();
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [day, setDay] = useState<number | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([e]) => setSize({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const drawing = useMemo(() => (size && size.w > 0 ? braid(points, size.w, size.h) : null), [points, size]);

  const last = points.length - 1;
  const shown = day ?? last;
  const at = drawing?.points[shown];
  const prices = points.map((p) => p.price);
  const label = c.chartLabel(
    karat, shortDate(points[0].date, lang), shortDate(points[last].date, lang),
    money(Math.min(...prices)), money(Math.max(...prices)),
  );
  // The chip stays inside the picture at both ends
  const chipX = at && size ? Math.min(Math.max(at.x, 74), size.w - 74) : 0;

  return (
    <figure dir="ltr">
      <div
        ref={box}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={shown}
        aria-valuetext={`${shortDate(points[shown].date, lang)}: ${money(points[shown].price)} ${c.egp}`}
        className="relative h-56 touch-pan-y select-none md:h-72"
        onPointerMove={(e) => {
          if (!size) return;
          const x = e.clientX - e.currentTarget.getBoundingClientRect().left;
          setDay(Math.min(last, Math.max(0, Math.round((x / (drawing?.points[last].x ?? size.w)) * last))));
        }}
        onPointerLeave={() => setDay(null)}
        onBlur={() => setDay(null)}
        onKeyDown={(e) => {
          const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
          if (step) setDay(Math.min(last, Math.max(0, shown + step)));
          else if (e.key === "Home") setDay(0);
          else if (e.key === "End") setDay(last);
          else return;
          e.preventDefault();
        }}
      >
        {drawing && size && at && (
          <>
            <svg width={size.w} height={size.h} className="braid absolute inset-0 overflow-visible" aria-hidden>
              <g fill="none" stroke="var(--gold)" strokeWidth="0.8" opacity="0.42">
                {drawing.strands.map((d, i) => <path key={i} d={d} />)}
              </g>
              <path d={drawing.line} fill="none" stroke="var(--gold)" strokeWidth="2.75" strokeLinejoin="round" />
            </svg>
            <svg width={size.w} height={size.h} className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden>
              {day !== null && <line x1={at.x} x2={at.x} y1={0} y2={size.h} stroke="var(--on-deep)" strokeOpacity="0.5" />}
              <circle cx={at.x} cy={at.y} r="6" fill="var(--deep)" stroke="var(--on-deep)" strokeWidth="3" />
            </svg>
            {day !== null && (
              <div
                className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-md bg-on-deep px-3 py-1.5 text-center text-sm leading-tight whitespace-nowrap text-[#10382f]"
                style={{ left: chipX }}
                dir={lang === "ar" ? "rtl" : "ltr"}
              >
                <span className="num text-base font-semibold">{money(points[day].price)}</span> {c.egp}
                <br />
                {shortDate(points[day].date, lang)}
              </div>
            )}
          </>
        )}
      </div>
      <div className="wrap mt-2 flex items-baseline justify-between gap-4 text-sm text-on-deep-2">
        <span dir="auto">{shortDate(points[0].date, lang)}</span>
        <figcaption dir="auto" className="text-center max-md:hidden">{c.chartHint}</figcaption>
        <span dir="auto">{shortDate(points[last].date, lang)}</span>
      </div>
    </figure>
  );
}
