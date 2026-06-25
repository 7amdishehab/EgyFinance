"use client";

import { useMarketStore } from "@/store/marketStore";
import { useLangStore } from "@/store/langStore";
import { TrendingUp, TrendingDown, Zap } from "lucide-react";

export default function LiveTicker() {
  const { goldData, currencyData, stocksData, silverData } = useMarketStore();
  const { lang } = useLangStore();
  const isAr = lang === "ar";

  const egpRates = currencyData?.egpRates ?? {};
  const gold21 = goldData?.pricePerGram?.k21 ?? 0;
  const gold24 = goldData?.pricePerGram?.k24 ?? 0;
  const silver = silverData?.pricePerGram ?? 0;
  const spyP = stocksData?.[0]?.price ?? 0;
  const spyC = stocksData?.[0]?.changePercent ?? 0;
  const qqP  = stocksData?.[1]?.price ?? 0;

  const items = [
    { flag: "🥇", labelAr: "ذهب 21", labelEn: "Gold 21K", val: gold21 > 0 ? gold21.toFixed(0) : "—", unit: isAr ? "ج" : "EGP", change: goldData?.changePercent ?? 0, color: "#D4A843" },
    { flag: "🏅", labelAr: "ذهب 24", labelEn: "Gold 24K", val: gold24 > 0 ? gold24.toFixed(0) : "—", unit: isAr ? "ج" : "EGP", change: goldData?.changePercent ?? 0, color: "#F0C865" },
    { flag: "🇺🇸", labelAr: "دولار", labelEn: "USD/EGP", val: egpRates?.USD ? (egpRates.USD as number).toFixed(2) : "—", unit: "", change: 0, color: "#3B82F6" },
    { flag: "🇪🇺", labelAr: "يورو", labelEn: "EUR/EGP", val: egpRates?.EUR ? (egpRates.EUR as number).toFixed(2) : "—", unit: "", change: 0, color: "#8B5CF6" },
    { flag: "🇸🇦", labelAr: "ريال", labelEn: "SAR/EGP", val: egpRates?.SAR ? (egpRates.SAR as number).toFixed(3) : "—", unit: "", change: 0, color: "#10B981" },
    { flag: "🇦🇪", labelAr: "درهم", labelEn: "AED/EGP", val: egpRates?.AED ? (egpRates.AED as number).toFixed(3) : "—", unit: "", change: 0, color: "#06B6D4" },
    { flag: "🥈", labelAr: "فضة", labelEn: "Silver", val: silver > 0 ? silver.toFixed(2) : "—", unit: isAr ? "ج" : "EGP", change: 0, color: "#94A3B8" },
    { flag: "📈", labelAr: "S&P 500", labelEn: "S&P 500", val: spyP > 0 ? spyP.toLocaleString() : "—", unit: "$", change: spyC, color: "#10B981" },
    { flag: "💻", labelAr: "ناسداك", labelEn: "Nasdaq", val: qqP > 0 ? qqP.toLocaleString() : "—", unit: "$", change: 0, color: "#8B5CF6" },
  ];

  const all = [...items, ...items, ...items];

  return (
    <div
      style={{
        position: "fixed",
        top: 68,
        left: 0,
        right: 0,
        zIndex: 99,
        height: 40,
        background: "linear-gradient(90deg, rgba(8,12,24,0.98) 0%, rgba(11,17,32,0.96) 100%)",
        borderBottom: "1px solid rgba(212,168,67,0.18)",
        backdropFilter: "blur(20px)",
        display: "flex",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {/* LIVE badge */}
      <div
        style={{
          flexShrink: 0,
          padding: "0 14px",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 7,
          borderInlineEnd: "1px solid rgba(255,255,255,0.08)",
          background: "linear-gradient(90deg, rgba(212,168,67,0.10), transparent)",
        }}
      >
        <Zap size={11} color="#D4A843" fill="#D4A843" />
        <span
          style={{
            fontSize: 10,
            fontWeight: 800,
            letterSpacing: "0.14em",
            color: "#D4A843",
            fontFamily: "'Outfit',sans-serif",
            textTransform: "uppercase",
          }}
        >
          {isAr ? "مباشر" : "LIVE"}
        </span>
        <span style={{ position: "relative", display: "inline-block", width: 7, height: 7 }}>
          <span style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "#10B981", animation: "tickerPulse 2s infinite" }} />
          <span style={{ display: "block", width: 7, height: 7, borderRadius: "50%", background: "#10B981" }} />
        </span>
      </div>

      {/* Scrolling strip */}
      <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
        {/* Fade edges */}
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 32, background: "linear-gradient(to right, rgba(8,12,24,0.9), transparent)", zIndex: 2, pointerEvents: "none" }} />
        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 32, background: "linear-gradient(to left, rgba(8,12,24,0.9), transparent)", zIndex: 2, pointerEvents: "none" }} />

        <div
          style={{ display: "flex", alignItems: "center", width: "max-content", animationDirection: isAr ? "reverse" : "normal" }}
          className="ticker-scroll"
          onMouseEnter={(e) => (e.currentTarget.style.animationPlayState = "paused")}
          onMouseLeave={(e) => (e.currentTarget.style.animationPlayState = "running")}
        >
          {all.map((item, i) => {
            const up = item.change > 0.01, dn = item.change < -0.01;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, padding: "0 18px", height: 40, borderInlineEnd: "1px solid rgba(255,255,255,0.05)", whiteSpace: "nowrap" }}>
                <span style={{ fontSize: 13 }}>{item.flag}</span>
                <span style={{ fontSize: 10, color: "rgba(148,163,184,0.6)", fontFamily: "'Outfit',sans-serif", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  {isAr ? item.labelAr : item.labelEn}
                </span>
                <span style={{ fontSize: 12, fontWeight: 700, color: item.color, fontFamily: "'Outfit',sans-serif" }}>
                  {item.val}
                  {item.unit && <span style={{ fontSize: 9, marginInlineStart: 2, color: "rgba(148,163,184,0.45)", fontWeight: 400 }}> {item.unit}</span>}
                </span>
                {item.change !== 0 && (
                  <span style={{ display: "flex", alignItems: "center", gap: 2, fontSize: 10, fontWeight: 600, color: up ? "#10B981" : dn ? "#EF4444" : "transparent", background: up ? "rgba(16,185,129,0.1)" : dn ? "rgba(239,68,68,0.1)" : "transparent", padding: "1px 5px", borderRadius: 4 }}>
                    {up ? <TrendingUp size={9} /> : dn ? <TrendingDown size={9} /> : null}
                    {item.change !== 0 && `${Math.abs(item.change).toFixed(2)}%`}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        .ticker-scroll { animation: tickerScroll 40s linear infinite; }
        @keyframes tickerScroll { 0%{transform:translateX(0)} 100%{transform:translateX(-33.333%)} }
        @keyframes tickerPulse  { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(2.2);opacity:0} }
      `}</style>
    </div>
  );
}
