"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowLeftRight } from "lucide-react";
import { useMarketStore } from "@/store/marketStore";
import { useLangStore } from "@/store/langStore";
import { t, tCurrency } from "@/lib/i18n";
import AnimatedNumber from "@/components/ui/AnimatedNumber";
import Badge from "@/components/ui/Badge";
import PriceChart from "@/components/ui/PriceChart";
import SectionHeader from "@/components/ui/SectionHeader";
import SkeletonCard from "@/components/ui/SkeletonCard";
import { LottieExchange } from "@/components/lottie/index";
import { usdMockData } from "@/lib/mockData";
import { fadeUp, stagger } from "@/lib/animations";

const CURRENCIES = ["EGP", "USD", "EUR", "GBP", "SAR", "AED", "KWD", "TRY", "CNY", "JPY"] as const;
const GRID_CURRENCIES = ["EUR", "GBP", "SAR", "AED", "KWD", "TRY", "CNY", "JPY"] as const;

const FLAG: Record<string, string> = {
  EUR: "🇪🇺", GBP: "🇬🇧", SAR: "🇸🇦", AED: "🇦🇪",
  KWD: "🇰🇼", TRY: "🇹🇷", CNY: "🇨🇳", JPY: "🇯🇵",
  USD: "🇺🇸", EGP: "🇪🇬",
};

export default function CurrencySection() {
  const { currencyData, isLoading } = useMarketStore();
  const lang = useLangStore((s) => s.lang);
  const isRtl = lang === "ar";

  const [amount, setAmount] = useState("1000");
  const [fromCurrency, setFromCurrency] = useState<string>("USD");
  const [toCurrency, setToCurrency] = useState<string>("EGP");

  const egpRates = useMemo(() => currencyData?.egpRates ?? {}, [currencyData]);
  const changes = currencyData?.changes ?? {};
  const usdRate = egpRates["USD"] ?? 0;

  const maxRate = useMemo(() => {
    const vals = GRID_CURRENCIES.map((c) => egpRates[c] ?? 0);
    return Math.max(...vals, 1);
  }, [egpRates]);

  function convert(amt: number, from: string, to: string): number {
    if (from === to) return amt;
    const fromEgp = from === "EGP" ? 1 : (egpRates[from] ?? 1);
    const toEgp = to === "EGP" ? 1 : (egpRates[to] ?? 1);
    return (amt * fromEgp) / toEgp;
  }

  const numAmt = parseFloat(amount || "0");
  const converted = isNaN(numAmt) ? 0 : convert(numAmt, fromCurrency, toCurrency);

  const inputClass = `w-full rounded-[var(--r-sm)] border border-[color:var(--border-2)] bg-[color:var(--bg-input)] px-3.5 py-2.5 text-[14px] text-[color:var(--text-1)] outline-none cursor-pointer ${isRtl ? "font-ar" : "font-display"}`;

  return (
    <section
      id="currency"
      className="section-wrap"
      style={{ background: "linear-gradient(180deg, transparent, rgba(59,130,246,0.03), transparent)" }}
    >
      <div className="container">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={fadeUp}>
          <SectionHeader
            titleAr="أسعار الصرف"
            titleEn="Exchange Rates"
            subtitleAr="مقارنة العملات مقابل الجنيه المصري"
            subtitleEn="Currencies vs Egyptian Pound"
            lang={lang}
            icon={<LottieExchange size={52} />}
          />
        </motion.div>

        {/* ── ROW 1: USD Hero Card ── */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          dir={isRtl ? "rtl" : "ltr"}
          className="glass mb-5 relative overflow-hidden p-8"
          style={{
            display: "grid",
            gridTemplateColumns: "60% 40%",
            gap: 24,
            alignItems: "center",
            background: "linear-gradient(135deg, rgba(59,130,246,0.06), var(--bg-card))",
            borderColor: "rgba(59,130,246,0.2)",
          }}
        >
          {/* Watermark */}
          <div
            aria-hidden
            className={`pointer-events-none absolute top-1/2 -translate-y-1/2 select-none font-['Outfit',sans-serif] text-[120px] font-black leading-none text-[color:var(--text-1)] opacity-[0.025] ${isRtl ? "-left-5" : "-right-5"}`}
            style={{ letterSpacing: -4 }}
          >
            USD
          </div>

          {/* Left: big rate */}
          <div>
            <div className="mb-2 text-[12px] font-medium text-[color:var(--text-3)]">
              {lang === "ar" ? "سعر الدولار الأمريكي" : "US Dollar Rate"}
            </div>
            {usdRate > 0 ? (
              <AnimatedNumber
                value={usdRate}
                lang={lang}
                decimals={2}
                style={{ fontSize: "clamp(2.8rem, 6vw, 5rem)", fontWeight: 900, color: "var(--blue)", lineHeight: 1 }}
              />
            ) : (
              <SkeletonCard height={60} />
            )}
            <div className="mt-2 text-[13px] text-[color:var(--text-3)]">
              {lang === "ar" ? "جنيه مصري" : "Egyptian Pound"}
            </div>
            <div className="mt-3">
              <Badge value={changes["USD"] ?? 0} />
            </div>
          </div>

          {/* Right: mini chart */}
          <div className="min-h-[1px] min-w-0">
            <PriceChart data={usdMockData} color="var(--blue)" height={120} gradientId="usdArea" />
          </div>
        </motion.div>

        {/* ── ROW 2: Currency Grid ── */}
        {isLoading && !currencyData ? (
          <div className="mb-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} height={130} />
            ))}
          </div>
        ) : (
          <motion.div
            variants={stagger(0.06)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="mb-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4"
          >
            {GRID_CURRENCIES.map((code) => {
              const rate = egpRates[code] ?? 0;
              const change = changes[code] ?? 0;
              const strength = maxRate > 0 ? (rate / maxRate) * 100 : 0;

              return (
                <motion.div
                  key={code}
                  variants={fadeUp}
                  className="glass"
                  dir={isRtl ? "rtl" : "ltr"}
                  style={{ padding: 18, textAlign: isRtl ? "right" : "left" }}
                >
                  {/* Flag + code + name */}
                  <div className="mb-2.5 flex items-center gap-2.5">
                    <span className="text-[20px]">{FLAG[code] ?? "🏳️"}</span>
                    <div>
                      <div className="text-[14px] font-bold">{code}</div>
                      <div className="text-[11px] text-[color:var(--text-3)]">{tCurrency(lang, code)}</div>
                    </div>
                  </div>

                  {/* Rate */}
                  {rate > 0 ? (
                    <>
                      <AnimatedNumber
                        value={rate}
                        lang="en"
                        decimals={rate > 10 ? 2 : rate > 1 ? 3 : 4}
                        style={{ fontSize: 20, fontWeight: 800, color: "var(--blue)" }}
                      />
                      <div className="mb-2 text-[11px] text-[color:var(--text-3)]">EGP</div>
                      <Badge value={change} />
                      {/* Strength bar */}
                      <div className="mt-2.5 h-[3px] overflow-hidden rounded-full bg-[color:var(--bg-card-2)]">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${strength.toFixed(1)}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.8, ease: "easeOut" }}
                          className="h-full rounded-full bg-[color:var(--gold)]"
                        />
                      </div>
                    </>
                  ) : (
                    <SkeletonCard height={60} />
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* ── ROW 3: Currency Converter ── */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          dir={isRtl ? "rtl" : "ltr"}
          className="glass-gold min-h-[1px] min-w-0 max-w-[640px] p-7"
        >
          <div className={`mb-5 flex items-center gap-2 text-[14px] font-bold text-[color:var(--gold)] ${isRtl ? "font-ar" : "font-display"}`}>
            <ArrowLeftRight size={16} />
            {t(lang, "currency.converter")}
          </div>

          {/* Inputs row */}
          <div className="mb-5 grid grid-cols-[1fr_auto_1fr] items-end gap-3 max-[480px]:grid-cols-1">
            {/* Amount + From */}
            <div>
              <label className={`mb-1.5 block text-[12px] text-[color:var(--text-3)] ${isRtl ? "font-ar" : "font-display"}`}>
                {lang === "ar" ? "المبلغ" : "Amount"}
              </label>
              <input
                id="converter-amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mb-2 w-full rounded-[var(--r-sm)] border border-[color:var(--border-2)] bg-[color:var(--bg-input)] px-3.5 py-2.5 font-['Outfit',monospace] text-[16px] text-[color:var(--text-1)] outline-none box-border"
              />
              <select id="converter-from" value={fromCurrency} onChange={(e) => setFromCurrency(e.target.value)} className={inputClass}>
                {CURRENCIES.map((c) => <option key={c} value={c}>{FLAG[c]} {c}</option>)}
              </select>
            </div>

            {/* Arrow */}
            <div className="flex items-center justify-center pb-1 text-[color:var(--gold)] max-[480px]:justify-center">
              <ArrowLeftRight size={20} />
            </div>

            {/* To */}
            <div>
              <label className={`mb-1.5 block text-[12px] text-[color:var(--text-3)] ${isRtl ? "font-ar" : "font-display"}`}>
                {lang === "ar" ? "إلى" : "To"}
              </label>
              <div className="mb-2 flex min-h-[42px] items-center rounded-[var(--r-sm)] border border-[color:var(--border-gold)] bg-[rgba(212,168,67,0.08)] px-3.5 py-2.5">
                <AnimatedNumber
                  value={converted}
                  lang="en"
                  decimals={2}
                  style={{ fontSize: 18, fontWeight: 800, color: "var(--gold)" }}
                />
              </div>
              <select id="converter-to" value={toCurrency} onChange={(e) => setToCurrency(e.target.value)} className={inputClass}>
                {CURRENCIES.map((c) => <option key={c} value={c}>{FLAG[c]} {c}</option>)}
              </select>
            </div>
          </div>

          {/* Rate footnote */}
          <div className="text-[11px] text-[color:var(--text-3)]">
            1 {fromCurrency} ={" "}
            {fromCurrency === "EGP"
              ? `${(1 / (egpRates[toCurrency] ?? 1)).toFixed(4)} ${toCurrency}`
              : `${convert(1, fromCurrency, toCurrency).toFixed(4)} ${toCurrency}`}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
