"use client";

import { useState } from "react";
import { money, typedNumber } from "@/lib/format";
import { useCopy } from "@/lib/i18n";
import { goldValue } from "@/lib/market/math";
import type { Quote } from "@/types/market";

export default function GoldCalculator({ quote, karat, failed }: { quote: Quote | undefined; karat: number; failed: boolean }) {
  const { c } = useCopy();
  const [mode, setMode] = useState<"buy" | "sell">("buy");
  const [grams, setGrams] = useState("10");
  const [making, setMaking] = useState("150");

  const result = quote && goldValue({ grams: Number(grams), quote, mode, making: Number(making) });

  return (
    <section aria-labelledby="calc-title" className="rounded-2xl bg-sheet p-5 text-ink md:p-7">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="calc-title" className="text-xl">{c.calcTitle}</h2>
        <p className="text-soft">{c.karat(karat)}</p>
      </div>

      <fieldset className="choices mt-4">
        <legend className="sr-only">{c.calcTitle}</legend>
        {(["buy", "sell"] as const).map((m) => (
          <label key={m}>
            <input type="radio" name="mode" checked={mode === m} onChange={() => setMode(m)} />
            <span>{m === "buy" ? c.iBuy : c.iSell}</span>
          </label>
        ))}
      </fieldset>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-sm">{c.weight}</span>
          <input className="field text-lg" inputMode="decimal" dir="ltr" value={grams} onChange={(e) => setGrams(typedNumber(e.target.value))} />
        </label>
        {mode === "buy" ? (
          <label className="block">
            <span className="mb-1.5 block text-sm">{c.making}</span>
            <input className="field text-lg" inputMode="decimal" dir="ltr" value={making} onChange={(e) => setMaking(typedNumber(e.target.value))} />
          </label>
        ) : (
          <p className="self-end pb-3 text-sm text-soft">{c.sellNote}</p>
        )}
      </div>

      <output className="mt-5 block border-t border-line pt-4">
        <span className="text-soft">{mode === "buy" ? c.youPay : c.youGet}</span>
        <span className="mt-0.5 flex items-baseline gap-2">
          {result ? (
            <strong className="num text-4xl font-semibold text-gold-text">{money(result.total)}</strong>
          ) : failed ? (
            <strong className="text-4xl">–</strong>
          ) : (
            <span className="waiting h-10 w-40" />
          )}
          {c.egp}
        </span>
        <span className="mt-1 block min-h-6 text-sm text-soft">
          {result && mode === "buy" && (
            <>
              {c.goldValue} <span className="num">{money(result.metal)}</span>
              {" + "}
              {c.makingTotal} <span className="num">{money(result.making)}</span>
            </>
          )}
        </span>
      </output>
    </section>
  );
}
