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

const CURRENCIES = [
  "EGP",
  "USD",
  "EUR",
  "GBP",
  "SAR",
  "AED",
  "KWD",
  "TRY",
  "CNY",
  "JPY",
] as const;
const GRID_CURRENCIES = [
  "EUR",
  "GBP",
  "SAR",
  "AED",
  "KWD",
  "TRY",
  "CNY",
  "JPY",
] as const;

const FLAG: Record<string, string> = {
  EUR: "🇪🇺",
  GBP: "🇬🇧",
  SAR: "🇸🇦",
  AED: "🇦🇪",
  KWD: "🇰🇼",
  TRY: "🇹🇷",
  CNY: "🇨🇳",
  JPY: "🇯🇵",
  USD: "🇺🇸",
  EGP: "🇪🇬",
};

export default function CurrencySection() {
  const { currencyData, isLoading } = useMarketStore();
  const lang = useLangStore((s) => s.lang);
  const isRtl = lang === "ar";
  const textAlign = isRtl ? "right" : "left";

  // Converter state
  const [amount, setAmount] = useState("1000");
  const [fromCurrency, setFromCurrency] = useState<string>("USD");
  const [toCurrency, setToCurrency] = useState<string>("EGP");

  const egpRates = currencyData?.egpRates ?? {};
  const changes = currencyData?.changes ?? {};
  const usdRate = egpRates["USD"] ?? 0;

  // Max rate for strength bar normalisation
  const maxRate = useMemo(() => {
    const vals = GRID_CURRENCIES.map((c) => egpRates[c] ?? 0);
    return Math.max(...vals, 1);
  }, [egpRates]);

  // Converter logic (all via EGP pivot)
  function convert(amt: number, from: string, to: string): number {
    if (from === to) return amt;
    const fromEgp = from === "EGP" ? 1 : (egpRates[from] ?? 1);
    const toEgp = to === "EGP" ? 1 : (egpRates[to] ?? 1);
    return (amt * fromEgp) / toEgp;
  }

  const numAmt = parseFloat(amount || "0");
  const converted = isNaN(numAmt)
    ? 0
    : convert(numAmt, fromCurrency, toCurrency);

  const selectStyle: React.CSSProperties = {
    padding: "10px 14px",
    background: "var(--bg-input)",
    border: "1px solid var(--border-2)",
    borderRadius: "var(--r-sm)",
    color: "var(--text-1)",
    fontSize: 14,
    outline: "none",
    cursor: "pointer",
    width: "100%",
    fontFamily: lang === "ar" ? "var(--font-ar)" : "var(--font-display)",
  };

  return (
    <section
      id="currency"
      className="section-wrap"
      style={{
        background:
          "linear-gradient(180deg, transparent, rgba(59,130,246,0.03), transparent)",
      }}
    >
      <div className="container">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUp}
        >
          <SectionHeader
            titleAr="أسعار الصرف"
            titleEn="Exchange Rates"
            subtitleAr="مقارنة العملات مقابل الجنيه المصري"
            subtitleEn="Currencies vs Egyptian Pound"
            lang={lang}
            icon={<LottieExchange size={52} />}
          />
        </motion.div>

        {/* ── ROW 1: USD Hero Card ────────────────────────────────── */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="glass usd-hero-card"
          dir={isRtl ? "rtl" : "ltr"}
          style={{
            padding: "32px",
            marginBottom: 20,
            display: "grid",
            gridTemplateColumns: "60% 40%",
            gap: 24,
            alignItems: "center",
            position: "relative",
            overflow: "hidden",
            background:
              "linear-gradient(135deg, rgba(59,130,246,0.06), var(--bg-card))",
            borderColor: "rgba(59,130,246,0.2)",
          }}
        >
          {/* Watermark */}
          <div
            aria-hidden
            style={{
              position: "absolute",
              top: "50%",
              [isRtl ? "left" : "right"]: -20,
              transform: "translateY(-50%)",
              fontSize: 120,
              fontWeight: 900,
              color: "var(--text-1)",
              opacity: 0.025,
              userSelect: "none",
              pointerEvents: "none",
              fontFamily: "var(--font-display)",
              letterSpacing: -4,
            }}
          >
            USD
          </div>

          {/* Left: big rate */}
          <div>
            <div
              style={{
                fontSize: 12,
                color: "var(--text-3)",
                fontWeight: 500,
                marginBottom: 8,
              }}
            >
              {lang === "ar" ? "سعر الدولار الأمريكي" : "US Dollar Rate"}
            </div>
            {usdRate > 0 ? (
              <AnimatedNumber
                value={usdRate}
                lang={lang}
                decimals={2}
                style={{
                  fontSize: "clamp(2.8rem, 6vw, 5rem)",
                  fontWeight: 900,
                  color: "var(--blue)",
                  lineHeight: 1,
                }}
              />
            ) : (
              <SkeletonCard height={60} />
            )}
            <div style={{ fontSize: 13, color: "var(--text-3)", marginTop: 8 }}>
              {lang === "ar" ? "جنيه مصري" : "Egyptian Pound"}
            </div>
            <div style={{ marginTop: 12 }}>
              <Badge value={changes["USD"] ?? 0} />
            </div>
          </div>

          {/* Right: mini chart */}
          <div style={{ minWidth: 0, minHeight: 1 }}>
            <PriceChart
              data={usdMockData}
              color="var(--blue)"
              height={120}
              gradientId="usdArea"
            />
          </div>
        </motion.div>

        {/* ── ROW 2: Currency Grid ────────────────────────────────── */}
        {isLoading && !currencyData ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 16,
              marginBottom: 20,
            }}
            className="currency-grid"
          >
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
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 16,
              marginBottom: 20,
            }}
            className="currency-grid"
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
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      marginBottom: 10,
                    }}
                  >
                    <span style={{ fontSize: 20 }}>{FLAG[code] ?? "🏳️"}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>
                        {code}
                      </div>
                      <div style={{ fontSize: 11, color: "var(--text-3)" }}>
                        {tCurrency(lang, code)}
                      </div>
                    </div>
                  </div>

                  {/* Rate */}
                  {rate > 0 ? (
                    <>
                      <AnimatedNumber
                        value={rate}
                        lang="en"
                        decimals={rate > 10 ? 2 : rate > 1 ? 3 : 4}
                        style={{
                          fontSize: 20,
                          fontWeight: 800,
                          color: "var(--blue)",
                        }}
                      />
                      <div
                        style={{
                          fontSize: 11,
                          color: "var(--text-3)",
                          marginBottom: 8,
                        }}
                      >
                        EGP
                      </div>
                      <Badge value={change} />

                      {/* Strength bar */}
                      <div
                        style={{
                          marginTop: 10,
                          height: 3,
                          borderRadius: 99,
                          background: "var(--bg-card-2)",
                          overflow: "hidden",
                        }}
                      >
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${strength.toFixed(1)}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.8, ease: "easeOut" }}
                          style={{
                            height: "100%",
                            background: "var(--gold)",
                            borderRadius: 99,
                          }}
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

        {/* ── ROW 3: Currency Converter ───────────────────────────── */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="glass-gold"
          dir={isRtl ? "rtl" : "ltr"}
          style={{ padding: "28px", maxWidth: 640, minWidth: 0, minHeight: 1 }}
        >
          <div
            style={{
              fontSize: 14,
              color: "var(--gold)",
              fontWeight: 700,
              marginBottom: 20,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <ArrowLeftRight size={16} />
            {t(lang, "currency.converter")}
          </div>

          {/* Inputs row */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr auto 1fr",
              gap: 12,
              alignItems: "flex-end",
              marginBottom: 20,
            }}
            className="converter-row"
          >
            {/* Amount + From */}
            <div>
              <label
                style={{
                  fontSize: 12,
                  color: "var(--text-3)",
                  display: "block",
                  marginBottom: 6,
                }}
              >
                {lang === "ar" ? "المبلغ" : "Amount"}
              </label>
              <input
                id="converter-amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  background: "var(--bg-input)",
                  border: "1px solid var(--border-2)",
                  borderRadius: "var(--r-sm)",
                  color: "var(--text-1)",
                  fontSize: 16,
                  fontFamily: "var(--font-mono)",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
              <select
                id="converter-from"
                value={fromCurrency}
                onChange={(e) => setFromCurrency(e.target.value)}
                style={{ ...selectStyle, marginTop: 8 }}
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {FLAG[c]} {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Arrow icon */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                paddingBottom: 4,
                color: "var(--gold)",
              }}
            >
              <ArrowLeftRight size={20} />
            </div>

            {/* To */}
            <div>
              <label
                style={{
                  fontSize: 12,
                  color: "var(--text-3)",
                  display: "block",
                  marginBottom: 6,
                }}
              >
                {lang === "ar" ? "إلى" : "To"}
              </label>
              <div
                style={{
                  padding: "10px 14px",
                  background: "rgba(212,168,67,0.08)",
                  border: "1px solid var(--border-gold)",
                  borderRadius: "var(--r-sm)",
                  minHeight: 42,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <AnimatedNumber
                  value={converted}
                  lang="en"
                  decimals={
                    toCurrency === "JPY" || toCurrency === "KWD" ? 2 : 2
                  }
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    color: "var(--gold)",
                  }}
                />
              </div>
              <select
                id="converter-to"
                value={toCurrency}
                onChange={(e) => setToCurrency(e.target.value)}
                style={{ ...selectStyle, marginTop: 8 }}
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {FLAG[c]} {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Rate footnote */}
          <div style={{ fontSize: 11, color: "var(--text-3)" }}>
            1 {fromCurrency} ={" "}
            {fromCurrency === "EGP"
              ? `${(1 / (egpRates[toCurrency] ?? 1)).toFixed(4)} ${toCurrency}`
              : `${convert(1, fromCurrency, toCurrency).toFixed(4)} ${toCurrency}`}
          </div>
        </motion.div>
      </div>

      <style>{`
        @media (max-width: 960px) {
          .currency-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 520px) {
          .currency-grid { grid-template-columns: 1fr !important; }
        }
        .converter-row { grid-template-columns: 1fr auto 1fr !important; }
        @media (max-width: 480px) {
          .converter-row { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}
