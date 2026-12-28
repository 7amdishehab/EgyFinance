"use client";

import { moment } from "@/lib/format";
import { useCopy } from "@/lib/i18n";
import { useRetry } from "@/hooks/useMarketData";
import type { Resource } from "@/store/marketStore";
import type { Freshness } from "@/types/market";

export function Section({ id, title, sub, children }: { id: string; title: string; sub: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="wrap py-14 md:py-20">
      <h2 id={`${id}-title`} className="text-2xl md:text-[2rem]">{title}</h2>
      <p className="mt-1 text-soft">{sub}</p>
      <div className="mt-8">{children}</div>
    </section>
  );
}

/** When the numbers were taken and from where. Says so plainly when they are old. */
export function Fresh({ data, className = "" }: { data: Freshness; className?: string }) {
  const { lang, c } = useCopy();
  const time = moment(data.asOf, lang);
  return (
    <p className={`text-sm ${className}`}>
      {data.stale ? c.staleNote(time) : c.updated(time)}
      <span className="mx-2 opacity-50" aria-hidden>|</span>
      {c.source(data.source)}
    </p>
  );
}

export function Unavailable({ what, resources }: { what: string; resources: Resource[] }) {
  const { c } = useCopy();
  const retry = useRetry(...resources);
  return (
    <div role="status" className="flex flex-wrap items-center gap-x-5 gap-y-3 border-y border-line py-6">
      <p>{c.unavailable(what)}</p>
      <button type="button" onClick={retry} className="min-h-11 rounded-lg border border-control px-4 font-medium hover:bg-accent-soft">
        {c.retry}
      </button>
    </div>
  );
}

export function Waiting({ rows = 5 }: { rows?: number }) {
  const { c } = useCopy();
  return (
    <div role="status" aria-label={c.loading} className="space-y-3">
      {Array.from({ length: rows }, (_, i) => <div key={i} className="waiting h-12" />)}
    </div>
  );
}
