"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useMarketStore } from "@/store/marketStore";
import { useLangStore } from "@/store/langStore";
import { t } from "@/lib/i18n";
import { timeAgo } from "@/lib/format";
import AnimatedNumber from "@/components/ui/AnimatedNumber";
import Badge from "@/components/ui/Badge";
import PriceChart from "@/components/ui/PriceChart";
import SectionHeader from "@/components/ui/SectionHeader";
import SkeletonCard from "@/components/ui/SkeletonCard";
import { LottieGoldCoin, LottieSilverCoin } from "@/components/lottie/index";
import { goldMockData } from "@/lib/mockData";
import { fadeUp, stagger } from "@/lib/animations";
import type { GoldGrams } from "@/types/market";

/* ── Gold history hook ── */
interface HistoryPoint { time: string; price: number; }

function useGoldHistory() {
  const [history, setHistory] = useState<HistoryPoint[] | null>(null);
  const [changePercent30d, setChangePercent30d] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/gold/history");
        if (!res.ok) throw new Error("history fetch failed");
        const data = await res.json() as {
          history: HistoryPoint[];
          changePercent30d: number;
        };
        if (!cancelled && data.history?.length) {
          setHistory(data.history);
          setChangePercent30d(data.changePercent30d ?? 0);
        }
      } catch {
        /* fall through — will use mockData */
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  return { history, changePercent30d, loading };
}

/* ── Karat Card ── */
interface KaratCardProps {
  label: string;
  karat: string;
  price: number;
  change: number;
  lang: "ar" | "en";
  highlight?: boolean;
}

function KaratCard({
  label,
  karat,
  price,
  change,
  lang,
  highlight = false,
}: KaratCardProps) {
  return (
    <div
      className={`glass relative flex flex-col gap-1.5 overflow-hidden p-[22px_20px] ${
        highlight ? "shadow-[0_0_28px_rgba(212,168,67,0.18)]" : ""
      }`}
      style={{
        background: highlight
          ? "linear-gradient(135deg, rgba(212,168,67,0.10), var(--bg-card))"
          : "linear-gradient(135deg, rgba(212,168,67,0.04), var(--bg-card))",
        borderColor: highlight ? "var(--border-gold)" : "var(--border-1)",
      }}
    >
      {/* Watermark */}
      <div
        aria-hidden
        className={`pointer-events-none absolute -bottom-2.5 select-none font-['Outfit',sans-serif] text-[90px] font-black leading-none text-[color:var(--text-1)] opacity-[0.04] ${
          lang === "ar" ? "-left-2" : "-right-2"
        }`}
      >
        {karat}
      </div>

      {/* Header row */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-medium text-[color:var(--text-3)]">
          {label}
        </span>
        <Badge value={change} />
      </div>

      {/* Big price */}
      <AnimatedNumber
        value={price}
        lang={lang}
        decimals={2}
        style={{
          fontSize: "clamp(1.8rem, 4vw, 2.6rem)",
          fontWeight: 900,
          color: "var(--gold)",
          lineHeight: 1.1,
        }}
      />

      {/* Unit */}
      <div className="text-[11px] text-[color:var(--text-3)]">
        {t(lang, "gold.egpPerGram")}
      </div>
    </div>
  );
}

/* ── Gold Section ── */
export default function GoldSection() {
  const { goldData, silverData, currencyData, isLoading, lastUpdated } =
    useMarketStore();
  const lang = useLangStore((s) => s.lang);

  const grams = goldData?.pricePerGram ?? null;
  const silverGram = silverData?.pricePerGram ?? null;
  const changePercent = goldData?.changePercent ?? 0;
  const hasGoldData = Boolean(
    grams?.k24 || grams?.k22 || grams?.k21 || grams?.k18 || grams?.k14,
  );
  const hasSilverData = silverData != null;

  const egpRate = currencyData?.egpRates?.["USD"] ?? 50.5;
  const pricePerOunce = goldData?.pricePerOunce ?? 0;
  const usdGoldPrice =
    pricePerOunce > 0 ? (pricePerOunce / egpRate).toFixed(0) : null;
  const silverGoldRatio =
    silverGram && grams?.k21 ? (silverGram / grams.k21).toFixed(4) : null;

  // Real 30-day historical chart data
  const { history: realHistory, changePercent30d, loading: historyLoading } = useGoldHistory();
  const chartData = realHistory ?? goldMockData;

  const KARATS: Array<{
    key: keyof GoldGrams;
    labelKey: string;
    karat: string;
    highlight?: boolean;
  }> = [
    { key: "k24", labelKey: "gold.k24", karat: "24K" },
    { key: "k22", labelKey: "gold.k22", karat: "22K" },
    { key: "k21", labelKey: "gold.k21", karat: "21K", highlight: true },
    { key: "k18", labelKey: "gold.k18", karat: "18K" },
    { key: "k14", labelKey: "gold.k14", karat: "14K" },
  ];

  return (
    <section id="gold" className="section-wrap">
      <div className="container">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUp}
        >
          <SectionHeader
            titleAr="أسعار الذهب والمعادن النفيسة"
            titleEn="Gold & Precious Metals"
            subtitleAr="أسعار محدّثة بشكل دوري من السوق المصري"
            subtitleEn="Periodically updated from the Egyptian market"
            lang={lang}
            icon={<LottieGoldCoin size={52} />}
          />
        </motion.div>

        {/* ── ROW 1: Karat Grid ── */}
        <motion.div
          variants={stagger(0.07)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="mb-5 grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
        >
          {hasGoldData ? (
            KARATS.map(({ key, labelKey, karat, highlight }) => (
              <motion.div
                key={key}
                variants={fadeUp}
                dir={lang === "ar" ? "rtl" : "ltr"}
                style={{ textAlign: lang === "ar" ? "right" : "left" }}
              >
                <KaratCard
                  label={t(lang, labelKey)}
                  karat={karat}
                  price={grams?.[key] ?? 0}
                  change={changePercent}
                  lang={lang}
                  highlight={highlight}
                />
              </motion.div>
            ))
          ) : isLoading ? (
            [0, 1, 2, 3].map((i) => (
              <motion.div key={i} variants={fadeUp}>
                <SkeletonCard height={160} />
              </motion.div>
            ))
          ) : (
            <motion.div
              key="no-data"
              variants={fadeUp}
              className="col-span-full"
            >
              <div
                className="rounded-[var(--r-lg)] border border-[color:var(--border-1)] bg-[color:var(--bg-card)] p-6 text-[color:var(--text-2)]"
                style={{ textAlign: lang === "ar" ? "right" : "left" }}
              >
                {lang === "ar"
                  ? "لا تتوفر بيانات أسعار العيارات حالياً"
                  : "Gold karat prices are currently unavailable"}
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* ── ROW 2: Silver Card ── */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="glass mb-5 flex flex-wrap items-center gap-6 p-[20px_28px]"
          style={{
            background:
              "linear-gradient(135deg, rgba(148,163,184,0.06), var(--bg-card))",
            borderColor: "var(--border-2)",
          }}
        >
          <LottieSilverCoin size={52} />
          <div className="min-w-[160px] flex-1">
            <div className="mb-1 text-[12px] font-medium text-[color:var(--text-3)]">
              {t(lang, "gold.silver")}
            </div>
            {silverGram !== null ? (
              <AnimatedNumber
                value={silverGram}
                lang={lang}
                decimals={2}
                style={{
                  fontSize: "clamp(1.6rem, 3.5vw, 2.4rem)",
                  fontWeight: 900,
                  color: "var(--text-2)",
                }}
              />
            ) : (
              <SkeletonCard height={40} />
            )}
            <div className="mt-0.5 text-[11px] text-[color:var(--text-3)]">
              {t(lang, "gold.egpPerGram")}
            </div>
          </div>
          {hasSilverData ? (
            <div className="flex flex-col items-end gap-2">
              <Badge value={silverData.changePercent} />
              <div className="text-[11px] text-[color:var(--text-3)]">
                {lang === "ar" ? "للأوقية" : "per oz"}&nbsp;
                <span className="font-semibold text-[color:var(--text-2)]">
                  {silverData.pricePerOunce?.toLocaleString("en-US", {
                    maximumFractionDigits: 0,
                  })}{" "}
                  EGP
                </span>
              </div>
            </div>
          ) : isLoading ? (
            <SkeletonCard height={40} />
          ) : (
            <div className="flex flex-col items-end gap-2">
              <div className="rounded-[var(--r-md)] border border-[color:var(--border-1)] bg-[color:var(--bg-card-2)] p-[12px_14px] text-[12px] text-[color:var(--text-2)]">
                {lang === "ar"
                  ? "بيانات الفضة غير متاحة حالياً."
                  : "Silver data is currently unavailable."}
              </div>
            </div>
          )}
        </motion.div>

        {/* ── ROW 3: Chart ── */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="glass mb-5 min-h-[1px] min-w-0 p-6"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="text-[13px] font-semibold text-[color:var(--text-2)]">
              {t(lang, "gold.chartTitle")}
            </div>
            {!historyLoading && changePercent30d !== 0 && (
              <span
                className="text-[12px] font-semibold"
                style={{ color: changePercent30d >= 0 ? "var(--green)" : "var(--red)" }}
              >
                {changePercent30d >= 0 ? "+" : ""}{changePercent30d}%
                {" "}
                <span className="font-normal text-[color:var(--text-3)]">
                  {lang === "ar" ? "(30 يوم)" : "(30d)"}
                </span>
              </span>
            )}
          </div>
          {historyLoading ? (
            <SkeletonCard height={260} />
          ) : (
            <PriceChart
              data={chartData}
              color="var(--gold)"
              height={260}
              showAxis
              gradientId="goldArea"
            />
          )}
        </motion.div>

        {/* ── ROW 4: Info Row (3 cards) ── */}
        <motion.div
          variants={stagger(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {/* USD price */}
          <motion.div variants={fadeUp} className="glass p-5">
            <div className="mb-2 text-[11px] text-[color:var(--text-3)]">
              {lang === "ar" ? "سعر الذهب (دولار)" : "Gold Price (USD)"}
            </div>
            <div className="font-['Outfit',monospace] text-[28px] font-extrabold text-[color:var(--blue)]">
              ${usdGoldPrice ?? "—"}
            </div>
            <div className="mt-1 text-[11px] text-[color:var(--text-3)]">
              {lang === "ar" ? "للأوقية" : "per oz"}
            </div>
          </motion.div>

          {/* Silver/Gold ratio */}
          <motion.div variants={fadeUp} className="glass p-5">
            <div className="mb-2 text-[11px] text-[color:var(--text-3)]">
              {lang === "ar" ? "نسبة الفضة / الذهب" : "Silver / Gold Ratio"}
            </div>
            <div className="font-['Outfit',monospace] text-[28px] font-extrabold text-[color:var(--gold)]">
              {silverGoldRatio ?? "—"}
            </div>
            <div className="mt-1 text-[11px] text-[color:var(--text-3)]">
              {lang === "ar"
                ? "جرام فضة / جرام ذهب ٢١"
                : "silver g / 21K gold g"}
            </div>
          </motion.div>

          {/* Last updated */}
          <motion.div
            variants={fadeUp}
            className="glass p-5 sm:col-span-2 lg:col-span-1"
          >
            <div className="mb-2 text-[11px] text-[color:var(--text-3)]">
              {t(lang, "gold.lastUpdated")}
            </div>
            <div className="text-[16px] font-bold text-[color:var(--text-1)]">
              {lastUpdated ? timeAgo(lastUpdated.toISOString(), lang) : "—"}
            </div>
            <div className="mt-1 text-[11px] text-[color:var(--text-3)]">
              {goldData?.timestamp
                ? new Date(goldData.timestamp).toLocaleTimeString(
                    lang === "ar" ? "ar-EG" : "en-US",
                    { hour: "2-digit", minute: "2-digit" },
                  )
                : ""}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
