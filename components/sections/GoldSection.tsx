"use client";

import { Fresh, Section, Unavailable, Waiting } from "@/components/ui/Section";
import { money } from "@/lib/format";
import { useCopy } from "@/lib/i18n";
import { purity, scaleQuote } from "@/lib/market/math";
import { useMarketStore } from "@/store/marketStore";
import { KARATS, type Quote } from "@/types/market";

const cell = "py-3.5 ps-3 text-end";

function Prices({ quote, digits = 0 }: { quote: Quote; digits?: number }) {
  const show = (n: number | null) => (n === null ? "–" : money(n, digits));
  return (
    <>
      <td className={`${cell} num text-lg font-semibold text-gold-text table-cell!`}>{show(quote.price)}</td>
      <td className={`${cell} num table-cell!`}>{show(quote.buy)}</td>
      <td className={`${cell} num table-cell!`}>{show(quote.sell)}</td>
    </>
  );
}

export default function GoldSection() {
  const { c } = useCopy();
  const metals = useMarketStore((s) => s.metals);
  const failed = useMarketStore((s) => s.failed.metals);

  const head = (first: string) => (
    <thead className="text-sm text-soft">
      <tr className="border-b border-control">
        <th scope="col" className="py-2 text-start font-normal">{first}</th>
        <th scope="col" className="py-2 ps-3 text-end font-normal">{c.colPrice}</th>
        <th scope="col" className="py-2 ps-3 text-end font-normal">{c.buy}</th>
        <th scope="col" className="py-2 ps-3 text-end font-normal">{c.sell}</th>
      </tr>
    </thead>
  );

  return (
    <Section id="gold" title={c.goldTitle} sub={c.goldSub}>
      {metals ? (
        <>
          <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1.35fr_1fr]">
            <table className="w-full">
              {head(c.colKarat)}
              <tbody>
                {KARATS.map((k) => (
                  <tr key={k} className="border-b border-line">
                    <th scope="row" className="py-3.5 text-start font-medium">
                      {c.karat(k)}
                      <span className="flex items-center gap-2 text-sm font-normal text-soft">
                        <span className="h-1.5 w-16 overflow-hidden rounded-full bg-line max-sm:hidden" aria-hidden>
                          <span className="block h-full bg-gold" style={{ width: `${purity(k) * 100}%` }} />
                        </span>
                        <span className="sr-only">{c.colPurity}</span>
                        <span className="num">{(purity(k) * 100).toFixed(1).replace(".0", "")}%</span>
                      </span>
                    </th>
                    <Prices quote={metals.karats[k]} />
                  </tr>
                ))}
              </tbody>
            </table>

            <table className="w-full self-start">
              {head("")}
              <tbody>
                {(
                  [
                    [c.poundCoin, c.poundCoinNote, scaleQuote(metals.karats[21], 8)],
                    [c.ounce, c.ounceNote, { price: metals.ounceEgp, buy: null, sell: null }],
                    [c.silver, c.silverNote, metals.silver],
                  ] as const
                ).map(([name, note, quote]) => (
                  <tr key={name} className="border-b border-line">
                    <th scope="row" className="py-3.5 text-start font-medium">
                      {name}
                      <span className="block text-sm font-normal text-soft">{note}</span>
                    </th>
                    <Prices quote={quote} digits={quote.price < 1000 ? 2 : 0} />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Fresh data={metals} className="mt-6 text-soft" />
        </>
      ) : failed ? (
        <Unavailable what={c.what.gold} resources={["metals"]} />
      ) : (
        <Waiting />
      )}
    </Section>
  );
}
