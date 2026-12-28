"use client";

import { useSyncExternalStore } from "react";
import Change from "@/components/ui/Change";
import { Fresh, Section, Unavailable, Waiting } from "@/components/ui/Section";
import Sparkline from "@/components/ui/Sparkline";
import { money } from "@/lib/format";
import { useCopy } from "@/lib/i18n";
import { clock, usSession } from "@/lib/market/math";
import { useMarketStore } from "@/store/marketStore";

const everyMinute = (onChange: () => void) => {
  const timer = setInterval(onChange, 20_000);
  return () => clearInterval(timer);
};
const minute = () => Math.floor(Date.now() / 60_000);

/** The New York day laid over a Cairo day, with a mark at the time now */
function Session() {
  const { c } = useCopy();
  const now = useSyncExternalStore(everyMinute, minute, () => 0);
  if (!now) return <div className="h-24" />;
  const s = usSession(new Date(now * 60_000));
  const at = (m: number) => `${(m / 1440) * 100}%`;

  return (
    <div className="border-t border-line pt-6">
      <p className="font-medium">{s.isOpen ? c.usOpen : c.usClosed}</p>
      <p className="text-soft">{c.usHours(clock(s.openAt), clock(s.closeAt))}</p>
      <div className="relative mt-5 h-3 rounded-full bg-line" dir="ltr" aria-hidden>
        <span className="absolute inset-y-0 rounded-full bg-accent" style={{ left: at(s.openAt), width: at(s.closeAt - s.openAt) }} />
        <span className="absolute -top-1.5 h-6 w-1 -translate-x-1/2 rounded-full bg-ink ring-2 ring-paper" style={{ left: at(s.now) }} />
      </div>
      <div className="mt-2 flex justify-between text-sm text-soft" dir="ltr" aria-hidden>
        {[0, 6, 12, 18, 24].map((h) => <span key={h}>{String(h).padStart(2, "0")}:00</span>)}
      </div>
    </div>
  );
}

export default function MarketsSection() {
  const { lang, c } = useCopy();
  const data = useMarketStore((s) => s.indices);
  const failed = useMarketStore((s) => s.failed.indices);

  return (
    <Section id="markets" title={c.marketsTitle} sub={c.marketsSub}>
      {data ? (
        <>
          <ul className="grid gap-x-16 md:grid-cols-2">
            {data.indices.map((index) => (
              <li key={index.symbol} className="grid grid-cols-[1fr_auto] items-center gap-x-6 border-t border-line py-6">
                <div>
                  <h3 className="font-medium">{lang === "ar" ? index.nameAr : index.nameEn}</h3>
                  <p className="mt-1 flex flex-wrap items-baseline gap-x-3">
                    <span className="num text-3xl font-semibold">{money(index.price)}</span>
                    <Change value={index.change1d} />
                  </p>
                </div>
                <div className="text-accent" dir="ltr">
                  <Sparkline points={index.points} width={200} height={64} className="h-14 w-32 sm:h-16 sm:w-50" />
                </div>
              </li>
            ))}
          </ul>
          <Session />
          <Fresh data={data} className="mt-8 text-soft" />
        </>
      ) : failed ? (
        <Unavailable what={c.what.markets} resources={["indices"]} />
      ) : (
        <Waiting rows={3} />
      )}
    </Section>
  );
}
