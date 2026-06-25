"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";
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

/* ── Karat Card ─────────────────────────────────────────────────── */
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
      className="glass"
      style={{
        padding: "22px 20px",
        display: "flex",
        flexDirection: "column",
        gap: 6,
        position: "relative",
        overflow: "hidden",
        background: highlight
          ? "linear-gradient(135deg, rgba(212,168,67,0.10), var(--bg-card))"
          : "linear-gradient(135deg, rgba(212,168,67,0.04), var(--bg-card))",
        borderColor: highlight ? "var(--border-gold)" : "var(--border-1)",
        boxShadow: highlight ? "0 0 28px rgba(212,168,67,0.18)" : undefined,
      }}
    >
      {/* Watermark */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          bottom: -10,
          right: lang === "ar" ? "auto" : -8,
          left: lang === "ar" ? -8 : "auto",
          fontSize: 90,
          fontWeight: 900,
          color: "var(--text-1)",
          opacity: 0.04,
          lineHeight: 1,
          userSelect: "none",
          pointerEvents: "none",
          fontFamily: "var(--font-display)",
        }}
      >
        {karat}
      </div>

      {/* Header row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <span style={{ fontSize: 12, color: "var(--text-3)", fontWeight: 500 }}>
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
      <div style={{ fontSize: 11, color: "var(--text-3)" }}>
        {t(lang, "gold.egpPerGram")}
      </div>
    </div>
  );
}

/* ── Gold Section ───────────────────────────────────────────────── */
export default function GoldSection() {
  const { goldData, silverData, currencyData, isLoading, lastUpdated } =
    useMarketStore();
  const lang = useLangStore((s) => s.lang);

  const grams = goldData?.pricePerGram ?? null;
  const silverGram = silverData?.pricePerGram ?? null;
  const changePercent = goldData?.changePercent ?? 0;
  const hasGoldData = Boolean(
    grams?.k24 || grams?.k21 || grams?.k18 || grams?.k14,
  );
  const hasSilverData = silverData != null;

  // Derived info cards
  const egpRate = currencyData?.egpRates?.["USD"] ?? 50.5;
  const pricePerOunce = goldData?.pricePerOunce ?? 0;
  const usdGoldPrice =
    pricePerOunce > 0 ? (pricePerOunce / egpRate).toFixed(0) : null;
  const silverGoldRatio =
    silverGram && grams?.k21 ? (silverGram / grams.k21).toFixed(4) : null;

  const KARATS: Array<{
    key: keyof GoldGrams;
    labelKey: string;
    karat: string;
    highlight?: boolean;
  }> = [
    { key: "k24", labelKey: "gold.k24", karat: "24K" },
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

        {/* ── ROW 1: Karat Grid ───────────────────────────────────── */}
        <motion.div
          variants={stagger(0.07)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 16,
            marginBottom: 20,
          }}
          className="karat-grid"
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
              style={{ gridColumn: "1 / -1" }}
            >
              <div
                style={{
                  padding: "24px",
                  borderRadius: "var(--r-lg)",
                  border: "1px solid var(--border-1)",
                  background: "var(--bg-card)",
                  color: "var(--text-2)",
                  textAlign: lang === "ar" ? "right" : "left",
                }}
              >
                {lang === "ar"
                  ? "لا تتوفر بيانات أسعار العيارات حالياً"
                  : "Gold karat prices are currently unavailable"}
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* ── ROW 2: Silver Card (horizontal full-width) ──────────── */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="glass"
          style={{
            padding: "20px 28px",
            marginBottom: 20,
            display: "flex",
            alignItems: "center",
            gap: 24,
            flexWrap: "wrap",
            background:
              "linear-gradient(135deg, rgba(148,163,184,0.06), var(--bg-card))",
            borderColor: "var(--border-2)",
          }}
        >
          <LottieSilverCoin size={52} />
          <div style={{ flex: 1, minWidth: 160 }}>
            <div
              style={{
                fontSize: 12,
                color: "var(--text-3)",
                fontWeight: 500,
                marginBottom: 4,
              }}
            >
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
            <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: 2 }}>
              {t(lang, "gold.egpPerGram")}
            </div>
          </div>
          {hasSilverData ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                gap: 8,
              }}
            >
              <Badge value={silverData.changePercent} />
              <div style={{ fontSize: 11, color: "var(--text-3)" }}>
                {lang === "ar" ? "للأوقية" : "per oz"}&nbsp;
                <span style={{ color: "var(--text-2)", fontWeight: 600 }}>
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
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                gap: 8,
              }}
            >
              <div
                style={{
                  padding: "12px 14px",
                  borderRadius: "var(--r-md)",
                  border: "1px solid var(--border-1)",
                  background: "var(--bg-card-2)",
                  color: "var(--text-2)",
                  fontSize: 12,
                }}
              >
                {lang === "ar"
                  ? "بيانات الفضة غير متاحة حالياً."
                  : "Silver data is currently unavailable."}
              </div>
            </div>
          )}
        </motion.div>

        {/* ── ROW 3: Chart (full-width) ───────────────────────────── */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="glass"
          style={{
            padding: "24px",
            marginBottom: 20,
            minWidth: 0,
            minHeight: 1,
          }}
        >
          <div
            style={{
              fontSize: 13,
              color: "var(--text-2)",
              fontWeight: 600,
              marginBottom: 16,
            }}
          >
            {t(lang, "gold.chartTitle")}
          </div>
          <PriceChart
            data={useMemo(() => {
              const latest = grams?.k21 ?? null;
              const baseDate = goldData?.timestamp
                ? new Date(goldData.timestamp)
                : new Date();
              if (latest) {
                const points: { time: string; price: number }[] = [];
                const count = 12;
                for (let i = count - 1; i >= 0; i--) {
                  const d = new Date(baseDate.getTime() - i * 5 * 60 * 1000);
                  const time = d.toLocaleTimeString(
                    lang === "ar" ? "ar-EG" : "en-US",
                    { hour: "2-digit", minute: "2-digit" },
                  );
                  points.push({ time, price: latest });
                }
                return points;
              }
              return goldMockData;
            }, [goldData, grams, lang])}
            color="var(--gold)"
            height={260}
            showAxis
            gradientId="goldArea"
          />
        </motion.div>

        {/* ── ROW 4: Info Row (3 cards) ───────────────────────────── */}
        <motion.div
          variants={stagger(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 16,
          }}
          className="gold-info-grid"
        >
          {/* USD price */}
          <motion.div
            variants={fadeUp}
            className="glass"
            style={{ padding: "20px" }}
          >
            <div
              style={{ fontSize: 11, color: "var(--text-3)", marginBottom: 8 }}
            >
              {lang === "ar" ? "سعر الذهب (دولار)" : "Gold Price (USD)"}
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 800,
                color: "var(--blue)",
                fontFamily: "var(--font-mono)",
              }}
            >
              ${usdGoldPrice ?? "—"}
            </div>
            <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: 4 }}>
              {lang === "ar" ? "للأوقية" : "per oz"}
            </div>
          </motion.div>

          {/* Silver/Gold ratio */}
          <motion.div
            variants={fadeUp}
            className="glass"
            style={{ padding: "20px" }}
          >
            <div
              style={{ fontSize: 11, color: "var(--text-3)", marginBottom: 8 }}
            >
              {lang === "ar" ? "نسبة الفضة / الذهب" : "Silver / Gold Ratio"}
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 800,
                color: "var(--gold)",
                fontFamily: "var(--font-mono)",
              }}
            >
              {silverGoldRatio ?? "—"}
            </div>
            <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: 4 }}>
              {lang === "ar"
                ? "جرام فضة / جرام ذهب ٢١"
                : "silver g / 21K gold g"}
            </div>
          </motion.div>

          {/* Last updated */}
          <motion.div
            variants={fadeUp}
            className="glass"
            style={{ padding: "20px" }}
          >
            <div
              style={{ fontSize: 11, color: "var(--text-3)", marginBottom: 8 }}
            >
              {t(lang, "gold.lastUpdated")}
            </div>
            <div
              style={{ fontSize: 16, fontWeight: 700, color: "var(--text-1)" }}
            >
              {lastUpdated ? timeAgo(lastUpdated.toISOString(), lang) : "—"}
            </div>
            <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: 4 }}>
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

      <style>{`
        @media (max-width: 900px) {
          .karat-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 520px) {
          .karat-grid { grid-template-columns: 1fr !important; }
          .gold-info-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 768px) {
          .gold-info-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>
    </section>
  );
}
