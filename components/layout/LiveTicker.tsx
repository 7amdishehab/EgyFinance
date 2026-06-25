"use client";

import { useMarketStore } from "@/store/marketStore";
import { useLangStore } from "@/store/langStore";
import {
  TrendingUp, TrendingDown, Zap, Coins, DollarSign,
  Euro, CircleDollarSign, BarChart2, Cpu, Layers,
} from "lucide-react";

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
  const qqP = stocksData?.[1]?.price ?? 0;

  const items = [
    { Icon: <Coins size={12} />, labelAr: "ذهب 21", labelEn: "Gold 21K", val: gold21 > 0 ? gold21.toFixed(0) : "—", unit: "EGP", change: goldData?.changePercent ?? 0, color: "#D4A843" },
    { Icon: <Coins size={12} />, labelAr: "ذهب 24", labelEn: "Gold 24K", val: gold24 > 0 ? gold24.toFixed(0) : "—", unit: "EGP", change: goldData?.changePercent ?? 0, color: "#F0C865" },
    { Icon: <Layers size={12} />, labelAr: "فضة", labelEn: "Silver", val: silver > 0 ? silver.toFixed(2) : "—", unit: "EGP", change: 0, color: "#94A3B8" },
    { Icon: <DollarSign size={12} />, labelAr: "دولار", labelEn: "USD/EGP", val: egpRates?.USD ? (egpRates.USD as number).toFixed(2) : "—", unit: "", change: 0, color: "#3B82F6" },
    { Icon: <Euro size={12} />, labelAr: "يورو", labelEn: "EUR/EGP", val: egpRates?.EUR ? (egpRates.EUR as number).toFixed(2) : "—", unit: "", change: 0, color: "#8B5CF6" },
    { Icon: <CircleDollarSign size={12} />, labelAr: "استرليني", labelEn: "GBP/EGP", val: egpRates?.GBP ? (egpRates.GBP as number).toFixed(2) : "—", unit: "", change: 0, color: "#A78BFA" },
    { Icon: <CircleDollarSign size={12} />, labelAr: "ريال", labelEn: "SAR/EGP", val: egpRates?.SAR ? (egpRates.SAR as number).toFixed(3) : "—", unit: "", change: 0, color: "#10B981" },
    { Icon: <CircleDollarSign size={12} />, labelAr: "درهم", labelEn: "AED/EGP", val: egpRates?.AED ? (egpRates.AED as number).toFixed(3) : "—", unit: "", change: 0, color: "#06B6D4" },
    { Icon: <BarChart2 size={12} />, labelAr: "S&P 500", labelEn: "S&P 500", val: spyP > 0 ? spyP.toLocaleString() : "—", unit: "$", change: spyC, color: "#10B981" },
    { Icon: <Cpu size={12} />, labelAr: "ناسداك", labelEn: "Nasdaq", val: qqP > 0 ? qqP.toLocaleString() : "—", unit: "$", change: 0, color: "#8B5CF6" },
  ];

  const all = [...items, ...items, ...items];

  return (
    <div className="fixed left-0 right-0 top-[68px] z-[99] flex h-[38px] items-center overflow-hidden border-b border-[rgba(212,168,67,0.15)] backdrop-blur-xl"
      style={{ background: "linear-gradient(90deg, rgba(8,12,24,0.98) 0%, rgba(11,17,32,0.96) 100%)" }}
    >
      {/* LIVE badge */}
      <div className="flex h-full shrink-0 items-center gap-1.5 border-e border-white/[0.07] px-3.5"
        style={{ background: "linear-gradient(90deg, rgba(212,168,67,0.08), transparent)" }}
      >
        <Zap size={10} color="#D4A843" fill="#D4A843" />
        <span className="font-['Outfit',sans-serif] text-[9px] font-extrabold uppercase tracking-[0.16em] text-[#D4A843]">
          {isAr ? "مباشر" : "LIVE"}
        </span>
        <span className="relative inline-block h-1.5 w-1.5">
          <span className="absolute inset-0 rounded-full bg-[#10B981] animate-[tickerPulse_2s_infinite]" />
          <span className="block h-1.5 w-1.5 rounded-full bg-[#10B981]" />
        </span>
      </div>

      {/* Scrolling strip */}
      <div className="relative flex-1 overflow-hidden">
        {/* Left fade */}
        <div className="pointer-events-none absolute bottom-0 left-0 top-0 z-[2] w-7"
          style={{ background: "linear-gradient(to right, rgba(8,12,24,0.95), transparent)" }} />
        {/* Right fade */}
        <div className="pointer-events-none absolute bottom-0 right-0 top-0 z-[2] w-7"
          style={{ background: "linear-gradient(to left, rgba(8,12,24,0.95), transparent)" }} />

        <div
          className={`flex w-max items-center ${isAr ? "ticker-scroll-rtl" : "ticker-scroll-ltr"}`}
          onMouseEnter={(e) => (e.currentTarget.style.animationPlayState = "paused")}
          onMouseLeave={(e) => (e.currentTarget.style.animationPlayState = "running")}
        >
          {all.map((item, i) => {
            const up = item.change > 0.01, dn = item.change < -0.01;
            return (
              <div
                key={i}
                className="flex h-[38px] items-center gap-[5px] whitespace-nowrap border-e border-white/[0.04] px-4"
              >
                <span className="flex opacity-70" style={{ color: item.color }}>{item.Icon}</span>
                <span className="font-['Outfit',sans-serif] text-[10px] uppercase tracking-[0.05em] text-[rgba(148,163,184,0.55)]">
                  {isAr ? item.labelAr : item.labelEn}
                </span>
                <span className="font-['Outfit',sans-serif] text-[12px] font-bold" style={{ color: item.color }}>
                  {item.val}
                  {item.unit && (
                    <span className="ms-0.5 text-[9px] font-normal text-[rgba(148,163,184,0.4)]"> {item.unit}</span>
                  )}
                </span>
                {item.change !== 0 && (
                  <span
                    className="flex items-center gap-0.5 rounded px-[5px] py-[1px] text-[10px] font-semibold"
                    style={{
                      color: up ? "#10B981" : dn ? "#EF4444" : "transparent",
                      background: up ? "rgba(16,185,129,0.1)" : dn ? "rgba(239,68,68,0.1)" : "transparent",
                    }}
                  >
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
        .ticker-scroll-ltr { animation: tickerScrollLtr 45s linear infinite; }
        .ticker-scroll-rtl { animation: tickerScrollRtl 45s linear infinite; }
        @keyframes tickerScrollLtr { 0%{transform:translateX(0)} 100%{transform:translateX(-33.333%)} }
        @keyframes tickerScrollRtl { 0%{transform:translateX(-66.666%)} 100%{transform:translateX(-33.333%)} }
        @keyframes tickerPulse { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(2.5);opacity:0} }
      `}</style>
    </div>
  );
}
