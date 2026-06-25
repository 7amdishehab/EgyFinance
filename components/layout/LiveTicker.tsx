"use client";

import { useMarketStore } from "@/store/marketStore";
import { useLangStore } from "@/store/langStore";
import {
  TrendingUp, TrendingDown, Zap,
  Coins, DollarSign, Euro, CircleDollarSign,
  BarChart2, Cpu, Layers
} from "lucide-react";

function CurrencyIcon({ code }: { code: string }) {
  const s = { width: 12, height: 12, flexShrink: 0 as const };
  switch (code) {
    case "USD": return <DollarSign {...s} />;
    case "EUR": return <Euro {...s} />;
    case "GBP": return <CircleDollarSign {...s} />;
    case "SAR": return <CircleDollarSign {...s} />;
    case "AED": return <CircleDollarSign {...s} />;
    default:    return <DollarSign {...s} />;
  }
}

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
    { Icon: <Coins size={12} />,            labelAr: "ذهب 21",  labelEn: "Gold 21K",  val: gold21 > 0 ? gold21.toFixed(0) : "—",  unit: "EGP", change: goldData?.changePercent ?? 0, color: "#D4A843" },
    { Icon: <Coins size={12} />,            labelAr: "ذهب 24",  labelEn: "Gold 24K",  val: gold24 > 0 ? gold24.toFixed(0) : "—",  unit: "EGP", change: goldData?.changePercent ?? 0, color: "#F0C865" },
    { Icon: <Layers size={12} />,           labelAr: "فضة",     labelEn: "Silver",    val: silver > 0 ? silver.toFixed(2) : "—",  unit: "EGP", change: 0, color: "#94A3B8" },
    { Icon: <DollarSign size={12} />,       labelAr: "دولار",   labelEn: "USD/EGP",   val: egpRates?.USD ? (egpRates.USD as number).toFixed(2) : "—", unit: "", change: 0, color: "#3B82F6" },
    { Icon: <Euro size={12} />,             labelAr: "يورو",    labelEn: "EUR/EGP",   val: egpRates?.EUR ? (egpRates.EUR as number).toFixed(2) : "—", unit: "", change: 0, color: "#8B5CF6" },
    { Icon: <CircleDollarSign size={12} />, labelAr: "استرليني",labelEn: "GBP/EGP",   val: egpRates?.GBP ? (egpRates.GBP as number).toFixed(2) : "—", unit: "", change: 0, color: "#A78BFA" },
    { Icon: <CircleDollarSign size={12} />, labelAr: "ريال",    labelEn: "SAR/EGP",   val: egpRates?.SAR ? (egpRates.SAR as number).toFixed(3) : "—", unit: "", change: 0, color: "#10B981" },
    { Icon: <CircleDollarSign size={12} />, labelAr: "درهم",    labelEn: "AED/EGP",   val: egpRates?.AED ? (egpRates.AED as number).toFixed(3) : "—", unit: "", change: 0, color: "#06B6D4" },
    { Icon: <BarChart2 size={12} />,        labelAr: "S&P 500", labelEn: "S&P 500",   val: spyP > 0 ? spyP.toLocaleString() : "—", unit: "$",  change: spyC, color: "#10B981" },
    { Icon: <Cpu size={12} />,              labelAr: "ناسداك",  labelEn: "Nasdaq",    val: qqP > 0 ? qqP.toLocaleString() : "—",  unit: "$",  change: 0, color: "#8B5CF6" },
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
        height: 38,
        background: "linear-gradient(90deg, rgba(8,12,24,0.98) 0%, rgba(11,17,32,0.96) 100%)",
        borderBottom: "1px solid rgba(212,168,67,0.15)",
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
          gap: 6,
          borderInlineEnd: "1px solid rgba(255,255,255,0.07)",
          background: "linear-gradient(90deg, rgba(212,168,67,0.08), transparent)",
        }}
      >
        <Zap size={10} color="#D4A843" fill="#D4A843" />
        <span style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.16em", color: "#D4A843", fontFamily: "'Outfit',sans-serif", textTransform: "uppercase" }}>
          {isAr ? "مباشر" : "LIVE"}
        </span>
        <span style={{ position: "relative", display: "inline-block", width: 6, height: 6 }}>
          <span style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "#10B981", animation: "tickerPulse 2s infinite" }} />
          <span style={{ display: "block", width: 6, height: 6, borderRadius: "50%", background: "#10B981" }} />
        </span>
      </div>

      {/* Scrolling strip */}
      <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 28, background: "linear-gradient(to right, rgba(8,12,24,0.95), transparent)", zIndex: 2, pointerEvents: "none" }} />
        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 28, background: "linear-gradient(to left, rgba(8,12,24,0.95), transparent)", zIndex: 2, pointerEvents: "none" }} />

        <div
          style={{ display: "flex", alignItems: "center", width: "max-content" }}
          className="ticker-scroll"
          onMouseEnter={(e) => (e.currentTarget.style.animationPlayState = "paused")}
          onMouseLeave={(e) => (e.currentTarget.style.animationPlayState = "running")}
        >
          {all.map((item, i) => {
            const up = item.change > 0.01, dn = item.change < -0.01;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 5, padding: "0 16px", height: 38, borderInlineEnd: "1px solid rgba(255,255,255,0.04)", whiteSpace: "nowrap" }}>
                <span style={{ color: item.color, opacity: 0.7, display: "flex" }}>{item.Icon}</span>
                <span style={{ fontSize: 10, color: "rgba(148,163,184,0.55)", fontFamily: "'Outfit',sans-serif", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  {isAr ? item.labelAr : item.labelEn}
                </span>
                <span style={{ fontSize: 12, fontWeight: 700, color: item.color, fontFamily: "'Outfit',sans-serif" }}>
                  {item.val}
                  {item.unit && <span style={{ fontSize: 9, marginInlineStart: 2, color: "rgba(148,163,184,0.4)", fontWeight: 400 }}> {item.unit}</span>}
                </span>
                {item.change !== 0 && (
                  <span style={{ display: "flex", alignItems: "center", gap: 2, fontSize: 10, fontWeight: 600, color: up ? "#10B981" : dn ? "#EF4444" : "transparent", background: up ? "rgba(16,185,129,0.1)" : dn ? "rgba(239,68,68,0.1)" : "transparent", padding: "1px 5px", borderRadius: 4 }}>
                    {up ? <TrendingUp size={8} /> : dn ? <TrendingDown size={8} /> : null}
                    {`${Math.abs(item.change).toFixed(2)}%`}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        .ticker-scroll { animation: tickerScroll 45s linear infinite; }
        @keyframes tickerScroll { 0%{transform:translateX(0)} 100%{transform:translateX(-33.333%)} }
        @keyframes tickerPulse  { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(2.5);opacity:0} }
        [dir="rtl"] .ticker-scroll { animation-direction: reverse; }
      `}</style>
    </div>
  );
}
