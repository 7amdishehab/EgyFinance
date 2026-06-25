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

/* Inline micro sparkline — no Recharts overhead in hero */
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
    <svg width={w} height={h} style={{ display: "block", opacity: 0.7 }}>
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
  const textAlign = isAr ? "right" : "left";

  const gold21 = goldData?.pricePerGram?.k21 ?? 0;
  const usdRate = currencyData?.egpRates?.USD ?? 0;
  const sentiment = aiSummary?.sentiment ?? "neutral";
  const sentimentInfo = SENTIMENT_MAP[sentiment] ?? SENTIMENT_MAP.neutral;
  const sentimentLabel = isAr
    ? sentimentInfo.ar
    : (aiSummary?.sentiment ?? "neutral");

  // Fake sparkline values for demo (replaced by live data when available)
  const goldSpark = [3040, 3065, 3058, 3090, 3080, 3110, 3095, gold21 || 3100];
  const usdSpark = [50.5, 51.2, 51.8, 52.0, 52.3, 52.5, 52.7, usdRate || 52.9];

  const words = isAr ? HEADLINE_WORDS_AR : HEADLINE_WORDS_EN;

  return (
    <section
      id="home"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
        paddingTop: 106, // navbar 68 + ticker 38
        paddingBottom: 60,
      }}
    >
      {/* ── Background: grid + diagonal + orbs ────────────── */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `
            linear-gradient(rgba(212,168,67,0.065) 1px, transparent 1px),
            linear-gradient(90deg, rgba(212,168,67,0.065) 1px, transparent 1px),
            linear-gradient(45deg, rgba(212,168,67,0.022) 1px, transparent 1px),
            linear-gradient(-45deg, rgba(212,168,67,0.022) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px, 60px 60px, 60px 60px, 60px 60px",
          maskImage:
            "radial-gradient(ellipse 90% 85% at 50% 45%, black 20%, rgba(0,0,0,0.6) 60%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 90% 85% at 50% 45%, black 20%, rgba(0,0,0,0.6) 60%, transparent 100%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />
      {/* Orb 1 — top-right gold (CSS animation — lighter than framer-motion) */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          top: "10%",
          right: "8%",
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: "rgba(212,168,67,0.10)",
          filter: "blur(120px)",
          pointerEvents: "none",
          zIndex: 0,
          animation: "heroOrb1 12s ease-in-out infinite alternate",
        }}
      />
      {/* Orb 2 — bottom-left blue */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          bottom: "15%",
          left: "5%",
          width: 350,
          height: 350,
          borderRadius: "50%",
          background: "rgba(59,130,246,0.08)",
          filter: "blur(120px)",
          pointerEvents: "none",
          zIndex: 0,
          animation: "heroOrb2 14s ease-in-out infinite alternate",
          animationDelay: "3s",
        }}
      />
      {/* Orb 3 — center-right purple */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          top: "40%",
          right: "20%",
          width: 280,
          height: 280,
          borderRadius: "50%",
          background: "rgba(139,92,246,0.07)",
          filter: "blur(120px)",
          pointerEvents: "none",
          zIndex: 0,
          animation: "heroOrb1 10s ease-in-out infinite alternate",
          animationDelay: "6s",
        }}
      />

      {/* ── Content ─────────────────────────────────────── */}
      <div
        className="container"
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          maxWidth: 960,
          gap: 0,
        }}
      >
        {/* 1. Badge */}
        <motion.div
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          style={{ marginBottom: 28 }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "7px 18px",
              borderRadius: 100,
              border: "1px solid var(--border-gold)",
              background: "var(--gold-dim)",
              fontSize: 13,
              color: "var(--gold)",
              fontWeight: 600,
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: "var(--green)",
                display: "inline-block",
                boxShadow: "0 0 6px var(--green)",
                animation: "pulse-hero 2s ease-in-out infinite",
              }}
            />
            {isAr ? "تحديث مباشر" : "Live Updates"}
          </span>
        </motion.div>

        {/* 2. Headline — word-by-word animation */}
        <h1
          style={{
            fontSize: "clamp(2.8rem, 6vw, 5rem)",
            fontWeight: 800,
            lineHeight: isAr ? 1.45 : 1.15,
            letterSpacing: isAr ? "0.01em" : "-0.03em",
            marginBottom: 28,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "0 0.3em",
            direction: isAr ? "rtl" : "ltr",
            textAlign: "center",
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
              style={{
                color: i === 0 ? "var(--gold)" : "var(--text-1)",
                display: "inline-block",
              }}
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
          style={{
            fontSize: "clamp(15px, 2vw, 18px)",
            color: "var(--text-2)",
            maxWidth: 560,
            lineHeight: 1.8,
            marginBottom: 44,
          }}
        >
          {isAr
            ? "أسعار الذهب والعملات والأسواق العالمية — كل البيانات في مكان واحد، محدّثة تلقائياً"
            : "Gold prices, currencies & global markets — all data in one place, updated automatically"}
        </motion.p>

        {/* 4. Live data cards row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 16,
            width: "100%",
            maxWidth: 820,
            marginBottom: 40,
          }}
          className="hero-cards"
        >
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
            style={{
              background:
                "linear-gradient(135deg, rgba(212,168,67,0.08), var(--bg-card))",
              border: "1px solid var(--border-gold)",
              borderRadius: "var(--r-lg)",
              padding: "20px",
              position: "relative",
              overflow: "hidden",
              textAlign,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 16,
                right: isAr ? "auto" : 16,
                left: isAr ? 16 : "auto",
                opacity: 0.3,
              }}
            >
              <LottieGoldCoin size={40} />
            </div>
            <div
              style={{
                fontSize: 12,
                color: "var(--text-3)",
                fontWeight: 500,
                marginBottom: 8,
              }}
            >
              {isAr ? "ذهب عيار ٢١" : "Gold 21K"}
            </div>
            {isLoading || !gold21 ? (
              <div
                className="skeleton"
                style={{
                  height: 32,
                  width: "70%",
                  borderRadius: 6,
                  marginBottom: 8,
                }}
              />
            ) : (
              <AnimatedNumber
                value={gold21}
                lang={lang}
                decimals={2}
                style={{ fontSize: 26, fontWeight: 800, color: "var(--gold)" }}
              />
            )}
            <div
              style={{ fontSize: 11, color: "var(--text-3)", marginBottom: 8 }}
            >
              {isAr ? "جنيه / جرام" : "EGP / gram"}
            </div>
            {goldData && <Badge value={goldData.changePercent} lang={lang} />}
            <div style={{ marginTop: 10 }}>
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
            className="usd-hero-card"
            style={{
              background:
                "linear-gradient(135deg, rgba(59,130,246,0.08), var(--bg-card))",
              border: "1px solid rgba(59,130,246,0.25)",
              borderRadius: "var(--r-lg)",
              padding: "20px",
              position: "relative",
              overflow: "hidden",
              textAlign,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 16,
                right: isAr ? "auto" : 16,
                left: isAr ? 16 : "auto",
                opacity: 0.3,
              }}
            >
              <LottieExchange size={40} />
            </div>
            <div
              style={{
                fontSize: 12,
                color: "var(--text-3)",
                fontWeight: 500,
                marginBottom: 8,
              }}
            >
              {isAr ? "الدولار الأمريكي" : "USD / EGP"}
            </div>
            {isLoading || !usdRate ? (
              <div
                className="skeleton"
                style={{
                  height: 32,
                  width: "70%",
                  borderRadius: 6,
                  marginBottom: 8,
                }}
              />
            ) : (
              <AnimatedNumber
                value={usdRate}
                lang="en"
                decimals={2}
                style={{ fontSize: 26, fontWeight: 800, color: "var(--blue)" }}
              />
            )}
            <div
              style={{ fontSize: 11, color: "var(--text-3)", marginBottom: 8 }}
            >
              {isAr ? "جنيه مصري" : "Egyptian Pound"}
            </div>
            {currencyData?.changes?.USD !== undefined && (
              <Badge value={currencyData.changes.USD} lang={lang} />
            )}
            <div style={{ marginTop: 10 }}>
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
            style={{
              background:
                "linear-gradient(135deg, rgba(139,92,246,0.08), var(--bg-card))",
              border: "1px solid rgba(139,92,246,0.25)",
              borderRadius: "var(--r-lg)",
              padding: "20px",
              position: "relative",
              overflow: "hidden",
              textAlign,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 16,
                right: isAr ? "auto" : 16,
                left: isAr ? 16 : "auto",
                opacity: 0.3,
              }}
            >
              <LottieAI size={40} />
            </div>
            <div
              style={{
                fontSize: 12,
                color: "var(--text-3)",
                fontWeight: 500,
                marginBottom: 8,
              }}
            >
              {isAr ? "مزاج السوق" : "Market Mood"}
            </div>
            <div
              style={{
                fontSize: 24,
                fontWeight: 800,
                color: sentimentInfo.color,
                marginBottom: 8,
                minHeight: 32,
              }}
            >
              {sentimentLabel}
            </div>
            <div
              style={{ fontSize: 11, color: "var(--text-3)", marginBottom: 8 }}
            >
              {isAr ? "تحليل ذكاء اصطناعي" : "AI Analysis"}
            </div>
            {aiSummary && (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  padding: "3px 10px",
                  borderRadius: 100,
                  background: "rgba(139,92,246,0.12)",
                  border: "1px solid rgba(139,92,246,0.25)",
                  fontSize: 11,
                  color: "rgba(139,92,246,1)",
                  fontWeight: 600,
                }}
              >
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
          style={{
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
            justifyContent: "center",
            marginBottom: 48,
          }}
        >
          {PILLS.map(({ icon: Icon, ar, en }) => (
            <span
              key={ar}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                padding: "7px 16px",
                borderRadius: 100,
                background: "var(--bg-card)",
                border: "1px solid var(--border-2)",
                fontSize: 13,
                color: "var(--text-2)",
                fontWeight: 500,
              }}
            >
              <Icon size={13} style={{ color: "var(--gold)", flexShrink: 0 }} />
              {isAr ? ar : en}
            </span>
          ))}
        </motion.div>

        {/* 6. Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
          }}
        >
          <span
            style={{ fontSize: 12, color: "var(--text-3)", letterSpacing: 1 }}
          >
            {isAr ? "اكتشف المزيد" : "Explore"}
          </span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          >
            <ChevronDown size={20} style={{ color: "var(--text-3)" }} />
          </motion.div>
        </motion.div>
      </div>

      <style>{`
        @keyframes pulse-hero {
          0%,100% { opacity:1; transform:scale(1); }
          50%      { opacity:0.5; transform:scale(0.85); }
        }
        @keyframes heroOrb1 {
          from { transform: translateY(0px); }
          to   { transform: translateY(-30px); }
        }
        @keyframes heroOrb2 {
          from { transform: translateY(0px); }
          to   { transform: translateY(30px); }
        }
        @media (max-width: 640px) {
          .hero-cards { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 900px) and (min-width: 641px) {
          .hero-cards { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>
    </section>
  );
}
