"use client";
import { motion } from "framer-motion";
import { Shield, RefreshCw, Sparkles, ChevronDown } from "lucide-react";
import { useMarketStore } from "@/store/marketStore";
import { useLangStore } from "@/store/langStore";
import AnimatedNumber from "@/components/ui/AnimatedNumber";
import Badge from "@/components/ui/Badge";
import LottieGoldCoin from "@/components/lottie/LottieGoldCoin";
import LottieExchange from "@/components/lottie/LottieExchange";
import LottieAI from "@/components/lottie/LottieAI";
import { fadeIn } from "@/lib/animations";

/* Inline micro sparkline */
function Sparkline({ values, color }: { values: number[]; color: string }) {
  if (!values.length) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const w = 80,
    h = 28;
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  });
  return (
    <svg width={w} height={h} className="block opacity-70">
      <polyline
        points={pts.join(" ")}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

const HEADLINE_WORDS_AR = ["تتبّع", "السوق", "المصري", "لحظةً", "بلحظة"];
const HEADLINE_WORDS_EN = [
  "Track",
  "Egyptian",
  "Markets",
  "in",
  "Real",
  "Time",
];

const PILLS = [
  { icon: Shield, ar: "بيانات موثوقة", en: "Reliable Data" },
  { icon: RefreshCw, ar: "تحديث تلقائي", en: "Auto Refresh" },
  { icon: Sparkles, ar: "تحليل ذكاء اصطناعي", en: "AI Analysis" },
];

const SENTIMENT_MAP: Record<string, { ar: string; color: string }> = {
  bullish: { ar: "إيجابي 📈", color: "var(--green)" },
  bearish: { ar: "سلبي 📉", color: "var(--red)" },
  neutral: { ar: "محايد ◉", color: "var(--gold)" },
};

export default function HeroSection() {
  const { goldData, currencyData, aiSummary, isLoading } = useMarketStore();
  const { lang } = useLangStore();
  const isAr = lang === "ar";

  const gold21 = goldData?.pricePerGram?.k21 ?? 0;
  const usdRate = currencyData?.egpRates?.USD ?? 0;
  const sentiment = aiSummary?.sentiment ?? "neutral";
  const sentimentInfo = SENTIMENT_MAP[sentiment] ?? SENTIMENT_MAP.neutral;
  const sentimentLabel = isAr
    ? sentimentInfo.ar
    : (aiSummary?.sentiment ?? "neutral");

  const goldSpark = [3040, 3065, 3058, 3090, 3080, 3110, 3095, gold21 || 3100];
  const usdSpark = [50.5, 51.2, 51.8, 52.0, 52.3, 52.5, 52.7, usdRate || 52.9];

  const words = isAr ? HEADLINE_WORDS_AR : HEADLINE_WORDS_EN;

  return (
    <section
      id="home"
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden pb-16 pt-[106px]"
    >
      {/* ── Background grid (2 layers max) ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 hidden sm:block"
        style={{
          backgroundImage: `
            linear-gradient(rgba(212,168,67,0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(212,168,67,0.06) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
          maskImage:
            "radial-gradient(ellipse 80% 75% at 50% 45%, black 15%, transparent 85%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 75% at 50% 45%, black 15%, transparent 85%)",
        }}
      />
      {/* Orb 1 — gold top-right (hidden on mobile) */}
      <div
        aria-hidden
        className="bg-pattern-orb pointer-events-none absolute right-[8%] top-[10%] z-0 h-[360px] w-[360px] rounded-full"
        style={{
          background: "rgba(212,168,67,0.09)",
          filter: "blur(70px)",
          willChange: "transform",
          animation: "heroOrb1 12s ease-in-out infinite alternate",
        }}
      />
      {/* Orb 2 — blue bottom-left (hidden on mobile) */}
      <div
        aria-hidden
        className="bg-pattern-orb pointer-events-none absolute bottom-[15%] left-[5%] z-0 h-[300px] w-[300px] rounded-full"
        style={{
          background: "rgba(59,130,246,0.07)",
          filter: "blur(70px)",
          willChange: "transform",
          animation: "heroOrb2 14s ease-in-out 3s infinite alternate",
        }}
      />

      {/* ── Content ── */}
      <div className="container relative z-[1] flex max-w-[960px] flex-col items-center text-center gap-0">
        {/* 1. Live badge */}
        <motion.div
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          className="mb-7"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--border-gold)] bg-[color:var(--gold-dim)] px-[18px] py-[7px] text-[13px] font-semibold text-[color:var(--gold)]">
            <span className="inline-block h-[7px] w-[7px] rounded-full bg-[color:var(--green)] shadow-[0_0_6px_var(--green)] animate-[pulse-hero_2s_ease-in-out_infinite]" />
            {isAr ? "تحديث مباشر" : "Live Updates"}
          </span>
        </motion.div>

        {/* 2. Headline — word-by-word animation */}
        <h1
          className="mb-7 flex flex-wrap justify-center gap-[0_0.3em] text-center"
          style={{
            fontSize: "clamp(2.8rem, 6vw, 5rem)",
            fontWeight: 800,
            lineHeight: isAr ? 1.45 : 1.15,
            letterSpacing: isAr ? "0.01em" : "-0.03em",
            direction: isAr ? "rtl" : "ltr",
            wordSpacing: isAr ? "0.05em" : "normal",
          }}
        >
          {words.map((word, i) => (
            <motion.span
              key={`${word}-${i}`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.1 + i * 0.1,
                duration: 0.55,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="inline-block"
              style={
                i === 0
                  ? {
                      background:
                        "linear-gradient(135deg, #FFFFFF 0%, #F8E08A 50%, #D4A843 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }
                  : { color: "var(--text-1)" }
              }
            >
              {word}
            </motion.span>
          ))}
        </h1>

        {/* 3. Subtitle */}
        <motion.p
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.6 }}
          className="mx-auto mb-11 max-w-[560px] text-center leading-[1.8] text-[color:var(--text-2)]"
          style={{ fontSize: "clamp(15px, 2vw, 18px)" }}
        >
          {isAr
            ? "أسعار الذهب والعملات والأسواق العالمية — كل البيانات في مكان واحد، محدّثة تلقائياً"
            : "Gold prices, currencies & global markets — all data in one place, updated automatically"}
        </motion.p>

        {/* 4. Live data cards */}
        <div className="mb-10 grid w-full max-w-[820px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Card 1 — Gold 21K */}
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-5%" }}
            transition={{
              delay: 0.1,
              duration: 0.55,
              ease: [0.22, 1, 0.36, 1],
            }}
            dir={isAr ? "rtl" : "ltr"}
            className="relative overflow-hidden rounded-[var(--r-lg)] border border-[color:var(--border-gold)] p-5"
            style={{
              background:
                "linear-gradient(135deg, rgba(212,168,67,0.08), var(--bg-card))",
              textAlign: isAr ? "right" : "left",
            }}
          >
            <div
              className={`absolute top-4 opacity-30 ${isAr ? "left-4" : "right-4"}`}
            >
              <LottieGoldCoin size={40} />
            </div>
            <div className="mb-2 text-[12px] font-medium text-[color:var(--text-3)]">
              {isAr ? "ذهب عيار ٢١" : "Gold 21K"}
            </div>
            {isLoading || !gold21 ? (
              <div className="skeleton mb-2 h-8 w-[70%] rounded" />
            ) : (
              <AnimatedNumber
                value={gold21}
                lang={lang}
                decimals={2}
                style={{ fontSize: 26, fontWeight: 800, color: "var(--gold)" }}
              />
            )}
            <div className="mb-2 text-[11px] text-[color:var(--text-3)]">
              {isAr ? "جنيه / جرام" : "EGP / gram"}
            </div>
            {goldData && <Badge value={goldData.changePercent} lang={lang} />}
            <div className="mt-2.5">
              <Sparkline values={goldSpark} color="var(--gold)" />
            </div>
          </motion.div>

          {/* Card 2 — USD/EGP */}
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-5%" }}
            transition={{
              delay: 0.2,
              duration: 0.55,
              ease: [0.22, 1, 0.36, 1],
            }}
            dir={isAr ? "rtl" : "ltr"}
            className="relative overflow-hidden rounded-[var(--r-lg)] border border-[rgba(59,130,246,0.25)] p-5"
            style={{
              background:
                "linear-gradient(135deg, rgba(59,130,246,0.08), var(--bg-card))",
              textAlign: isAr ? "right" : "left",
            }}
          >
            <div
              className={`absolute top-4 opacity-30 ${isAr ? "left-4" : "right-4"}`}
            >
              <LottieExchange size={40} />
            </div>
            <div className="mb-2 text-[12px] font-medium text-[color:var(--text-3)]">
              {isAr ? "الدولار الأمريكي" : "USD / EGP"}
            </div>
            {isLoading || !usdRate ? (
              <div className="skeleton mb-2 h-8 w-[70%] rounded" />
            ) : (
              <AnimatedNumber
                value={usdRate}
                lang="en"
                decimals={2}
                style={{ fontSize: 26, fontWeight: 800, color: "var(--blue)" }}
              />
            )}
            <div className="mb-2 text-[11px] text-[color:var(--text-3)]">
              {isAr ? "جنيه مصري" : "Egyptian Pound"}
            </div>
            {currencyData?.changes?.USD !== undefined && (
              <Badge value={currencyData.changes.USD} lang={lang} />
            )}
            <div className="mt-2.5">
              <Sparkline values={usdSpark} color="var(--blue)" />
            </div>
          </motion.div>

          {/* Card 3 — Market Mood */}
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-5%" }}
            transition={{
              delay: 0.3,
              duration: 0.55,
              ease: [0.22, 1, 0.36, 1],
            }}
            dir={isAr ? "rtl" : "ltr"}
            className="relative overflow-hidden rounded-[var(--r-lg)] border border-[rgba(139,92,246,0.25)] p-5 sm:col-span-2 lg:col-span-1"
            style={{
              background:
                "linear-gradient(135deg, rgba(139,92,246,0.08), var(--bg-card))",
              textAlign: isAr ? "right" : "left",
            }}
          >
            <div
              className={`absolute top-4 opacity-30 ${isAr ? "left-4" : "right-4"}`}
            >
              <LottieAI size={40} />
            </div>
            <div className="mb-2 text-[12px] font-medium text-[color:var(--text-3)]">
              {isAr ? "حالة السوق" : "Market Mood"}
            </div>
            <div
              className="mb-2 min-h-8 text-2xl font-extrabold"
              style={{ color: sentimentInfo.color }}
            >
              {sentimentLabel}
            </div>
            <div className="mb-2 text-[11px] text-[color:var(--text-3)]">
              {isAr ? "تحليل ذكاء اصطناعي" : "AI Analysis"}
            </div>
            {aiSummary && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[rgba(139,92,246,0.25)] bg-[rgba(139,92,246,0.12)] px-2.5 py-[3px] text-[11px] font-semibold text-[rgba(139,92,246,1)]">
                ✨ Gemini
              </span>
            )}
          </motion.div>
        </div>

        {/* 5. Feature pills */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.4 }}
          className="mb-12 flex flex-wrap justify-center gap-2.5"
        >
          {PILLS.map(({ icon: Icon, ar, en }) => (
            <motion.span
              key={ar}
              whileHover={{ y: -2, scale: 1.04 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="inline-flex cursor-default items-center gap-2 rounded-full border border-[rgba(212,168,67,0.2)] px-[18px] py-2 pe-[18px] ps-2.5 text-[13px] font-medium text-[color:var(--text-2)] backdrop-blur-md shadow-[0_2px_12px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.04)]"
              style={{
                background:
                  "linear-gradient(135deg, rgba(212,168,67,0.08) 0%, rgba(17,28,48,0.6) 100%)",
              }}
            >
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-[rgba(212,168,67,0.2)] bg-[rgba(212,168,67,0.12)]">
                <Icon size={12} className="text-[color:var(--gold)]" />
              </span>
              {isAr ? ar : en}
            </motion.span>
          ))}
        </motion.div>

        {/* 6. Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="flex flex-col items-center gap-1.5"
        >
          <span className="text-[12px] tracking-widest text-[color:var(--text-3)]">
            {isAr ? "اكتشف المزيد" : "Explore"}
          </span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          >
            <ChevronDown size={20} className="text-[color:var(--text-3)]" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
