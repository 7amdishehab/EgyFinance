"use client";

import { ArrowLeftRight } from "lucide-react";
import { useState } from "react";
import Change from "@/components/ui/Change";
import { Fresh, Section, Unavailable, Waiting } from "@/components/ui/Section";
import Sparkline from "@/components/ui/Sparkline";
import { money, rate, typedNumber } from "@/lib/format";
import { currencyName, useCopy } from "@/lib/i18n";
import { convert, rangeChange } from "@/lib/market/math";
import { useMarketStore } from "@/store/marketStore";
import { CURRENCIES, type CurrencyData, type CurrencyOrEgp } from "@/types/market";

const ALL: CurrencyOrEgp[] = ["EGP", ...CURRENCIES];

function Converter({ data }: { data: CurrencyData }) {
  const { lang, c } = useCopy();
  const [amount, setAmount] = useState("100");
  const [from, setFrom] = useState<CurrencyOrEgp>("USD");
  const [to, setTo] = useState<CurrencyOrEgp>("EGP");
  const result = convert(Number(amount), from, to, data.rates);
  const one = convert(1, from, to, data.rates);

  const picker = (label: string, value: CurrencyOrEgp, set: (code: CurrencyOrEgp) => void) => (
    <label className="block min-w-0 flex-1">
      <span className="mb-1.5 block text-sm">{label}</span>
      <select className="field ps-3! pe-1!" value={value} onChange={(e) => set(e.target.value as CurrencyOrEgp)}>
        {ALL.map((code) => (
          <option key={code} value={code}>{currencyName(code, lang)}</option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="rounded-2xl bg-accent-soft p-5 md:p-7 lg:sticky lg:top-24">
      <h3 className="text-xl">{c.convertTitle}</h3>
      <label className="mt-4 block">
        <span className="mb-1.5 block text-sm">{c.amount}</span>
        <input
          className="field text-xl"
          inputMode="decimal"
          dir="ltr"
          value={amount}
          onChange={(e) => setAmount(typedNumber(e.target.value, 12))}
        />
      </label>
      <div className="mt-4 flex items-end gap-2">
        {picker(c.from, from, setFrom)}
        <button
          type="button"
          onClick={() => {
            setFrom(to);
            setTo(from);
          }}
          aria-label={c.swap}
          title={c.swap}
          className="grid size-12 shrink-0 place-items-center rounded-lg border border-control hover:bg-sheet"
        >
          <ArrowLeftRight size={18} aria-hidden />
        </button>
        {picker(c.to, to, setTo)}
      </div>
      <output className="mt-6 block">
        <span className="text-soft">{c.equals}</span>
        <span className="block">
          <strong className="num text-4xl font-semibold break-all">{result === null ? "–" : money(result, 2)}</strong>
        </span>
        <span>{currencyName(to, lang)}</span>
        {one !== null && (
          <span className="mt-3 block text-sm text-soft">
            <span className="num">1 {from} = {rate(one)} {to}</span>
          </span>
        )}
      </output>
    </div>
  );
}

export default function CurrencySection() {
  const { lang, c } = useCopy();
  const data = useMarketStore((s) => s.currencies);
  const history = useMarketStore((s) => s.currencyHistory);
  const failed = useMarketStore((s) => s.failed.currencies);

  return (
    <div className="border-y border-line bg-sheet">
      <Section id="currency" title={c.currencyTitle} sub={c.currencySub}>
        {data ? (
          <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1.35fr_1fr]">
            <div>
              <table className="w-full">
                <thead className="text-sm text-soft">
                  <tr className="border-b border-control">
                    <th scope="col" className="py-2 text-start font-normal">{c.colCurrency}</th>
                    <th scope="col" className="py-2 ps-3 text-end font-normal">{c.colRate}</th>
                    {history && (
                      <>
                        <th scope="col" className="py-2 ps-6 text-start font-normal max-sm:hidden">{c.colMonth}</th>
                        <th scope="col" className="py-2 ps-3 text-end font-normal">{c.colChange}</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {CURRENCIES.map((code) => {
                    const points = history?.series[code] ?? [];
                    return (
                      <tr key={code} className="border-b border-line">
                        <th scope="row" className="py-3 text-start font-medium">
                          {currencyName(code, lang)}
                          <span className="ms-2 text-sm font-normal text-soft">{code}</span>
                        </th>
                        <td className="py-3 ps-3 text-end">
                          <span className="num text-lg font-semibold">{rate(data.rates[code])}</span>
                        </td>
                        {history && (
                          <>
                            <td className="py-3 ps-6 text-accent max-sm:hidden">
                              <div dir="ltr" className="w-fit"><Sparkline points={points} className="h-9 w-30" /></div>
                            </td>
                            <td className="py-3 ps-3 text-end">{points.length > 1 ? <Change value={rangeChange(points)} /> : "–"}</td>
                          </>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <Fresh data={data} className="mt-6 text-soft" />
            </div>
            <div><Converter data={data} /></div>
          </div>
        ) : failed ? (
          <Unavailable what={c.what.currency} resources={["currencies", "currencyHistory"]} />
        ) : (
          <Waiting rows={9} />
        )}
      </Section>
    </div>
  );
}
