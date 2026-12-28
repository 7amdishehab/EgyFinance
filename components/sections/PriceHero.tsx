"use client";

import { useMemo, useState } from "react";
import GoldCalculator from "@/components/sections/GoldCalculator";
import BraidChart from "@/components/ui/BraidChart";
import Change from "@/components/ui/Change";
import { Fresh } from "@/components/ui/Section";
import { useRetry } from "@/hooks/useMarketData";
import { money } from "@/lib/format";
import { useCopy } from "@/lib/i18n";
import { purity } from "@/lib/market/math";
import { useMarketStore } from "@/store/marketStore";
import { KARATS, type Karat } from "@/types/market";

export default function PriceHero() {
  const { c } = useCopy();
  const metals = useMarketStore((s) => s.metals);
  const history = useMarketStore((s) => s.goldHistory);
  const failed = useMarketStore((s) => s.failed);
  const retry = useRetry("metals", "goldHistory");
  const [karat, setKarat] = useState<Karat>(21);

  const quote = metals?.karats[karat];
  const points = useMemo(
    () => history?.points.map((p) => ({ date: p.date, price: p.price * purity(karat) })),
    [history, karat],
  );

  return (
    <section aria-labelledby="price-title" className="on-deep overflow-clip bg-deep pb-8 text-on-deep">
      <div className="wrap grid gap-x-16 gap-y-10 pt-8 md:pt-12 lg:grid-cols-[1fr_26rem]">
        <div>
          <h1 id="price-title" className="text-xl font-medium md:text-2xl">{c.gramOf(karat)}</h1>

          {quote ? (
            <p className="mt-1 flex flex-wrap items-baseline gap-x-4">
              <span className="num text-[clamp(4rem,11vw,8.5rem)] leading-[1.1] font-semibold tracking-tight">{money(quote.price)}</span>
              <span className="text-2xl">{c.egp}</span>
            </p>
          ) : failed.metals ? (
            <div className="my-6">
              <p className="text-2xl">{c.unavailable(c.what.gold)}</p>
              <button type="button" onClick={retry} className="mt-4 min-h-12 rounded-lg bg-gold px-5 font-medium text-[#10382f]">
                {c.retry}
              </button>
            </div>
          ) : (
            <div className="waiting my-4 h-[clamp(4rem,10vw,8rem)] w-72 max-w-full" />
          )}

          <dl className="mt-2 flex min-h-7 flex-wrap gap-x-8 gap-y-1">
            {history && (
              <div className="flex gap-2">
                <dd><Change value={history.change1d} className="text-on-deep" /></dd>
                <dt className="text-on-deep-2">{c.today}</dt>
              </div>
            )}
            {quote?.buy != null && (
              <div className="flex gap-2">
                <dt className="text-on-deep-2">{c.buy}</dt>
                <dd className="num font-medium">{money(quote.buy)}</dd>
              </div>
            )}
            {quote?.sell != null && (
              <div className="flex gap-2">
                <dt className="text-on-deep-2">{c.sell}</dt>
                <dd className="num font-medium">{money(quote.sell)}</dd>
              </div>
            )}
          </dl>

          <fieldset className="choices deep mt-6 max-w-md">
            <legend className="sr-only">{c.chooseKarat}</legend>
            {[...KARATS].map((k) => (
              <label key={k}>
                <input type="radio" name="karat" checked={karat === k} onChange={() => setKarat(k)} aria-label={c.karat(k)} />
                <span className="text-lg">{k}</span>
              </label>
            ))}
          </fieldset>

          <div className="mt-5 min-h-12 text-on-deep-2">
            {metals && <Fresh data={metals} />}
            <p className="mt-1 max-w-[56ch] text-sm">{c.worldNote}</p>
          </div>
        </div>
        <GoldCalculator quote={quote} karat={karat} failed={Boolean(failed.metals)} />
      </div>

      <div className="mt-8 md:mt-10">
        {points ? (
          <BraidChart points={points} karat={karat} />
        ) : (
          <div className="grid h-56 place-items-center text-on-deep-2 md:h-72">
            {failed.goldHistory ? c.chartMissing : <span role="status">{c.loading}</span>}
          </div>
        )}
      </div>
    </section>
  );
}
