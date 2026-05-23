"use client";

import { useMarketStore } from "@/store/marketStore";
import { useLangStore } from "@/store/langStore";
import { TrendingUp, TrendingDown } from "lucide-react";

export default function LiveTicker() {
  const { goldData, currencyData, stocksData, silverData } = useMarketStore();
  const { lang } = useLangStore();
  const isAr = lang === "ar";

  const egp = currencyData?.rates?.EGP ?? 0;
  const gold21 = goldData?.pricePerGram?.k21 ?? 0;
  const silver = silverData?.pricePerGram ?? 0;
  const spyP = stocksData?.[0]?.price ?? 0;
  const spyC = stocksData?.[0]?.changePercent ?? 0;

  const items = [
    {
      labelAr: "ذهب ٢١",
      labelEn: "Gold 21K",
      val: gold21 > 0 ? gold21.toFixed(0) : "—",
      unit: isAr ? "ج" : "EGP",
      change: goldData?.changePercent ?? 0,
      color: "#D4A843",
    },
    {
      labelAr: "دولار",
      labelEn: "USD/EGP",
      val: egp > 0 ? egp.toFixed(2) : "—",
      unit: "",
      change: 0,
      color: "#3B82F6",
    },
    {
      labelAr: "يورو",
      labelEn: "EUR/EGP",
      val: currencyData?.egpRates?.EUR
        ? currencyData.egpRates.EUR.toFixed(2)
        : "—",
      unit: "",
      change: 0,
      color: "#8B5CF6",
    },
    {
      labelAr: "فضة",
      labelEn: "Silver",
      val: silver > 0 ? silver.toFixed(2) : "—",
      unit: isAr ? "ج" : "EGP",
      change: 0,
      color: "#94A3B8",
    },
    {
      labelAr: "S&P 500",
      labelEn: "S&P 500",
      val: spyP > 0 ? spyP.toLocaleString() : "—",
      unit: "$",
      change: spyC,
      color: "#10B981",
    },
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
        background: "rgba(8,12,24,0.95)",
        borderBottom: "1px solid rgba(212,168,67,0.15)",
        backdropFilter: "blur(16px)",
        display: "flex",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          flexShrink: 0,
          padding: "0 16px",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 8,
          borderInlineEnd: "1px solid rgba(255,255,255,0.08)",
          background: "rgba(212,168,67,0.06)",
        }}
      >
        <span
          style={{
            position: "relative",
            display: "inline-block",
            width: 8,
            height: 8,
          }}
        >
          <span
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              background: "#10B981",
              animation: "tickerPulse 2s infinite",
            }}
          />
          <span
            style={{
              display: "block",
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: "#10B981",
            }}
          />
        </span>
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.12em",
            color: "#D4A843",
            fontFamily: "'Outfit',sans-serif",
            textTransform: "uppercase",
          }}
        >
          {isAr ? "مباشر" : "LIVE"}
        </span>
      </div>

      <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            width: "max-content",
          }}
          className="ticker-scroll"
          onMouseEnter={(e) =>
            (e.currentTarget.style.animationPlayState = "paused")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.animationPlayState = "running")
          }
        >
          {all.map((item, i) => {
            const up = item.change > 0.01,
              dn = item.change < -0.01;
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "0 20px",
                  height: 38,
                  borderInlineEnd: "1px solid rgba(255,255,255,0.06)",
                  whiteSpace: "nowrap",
                }}
              >
                <span
                  style={{
                    fontSize: 10,
                    color: "rgba(148,163,184,0.7)",
                    fontFamily: "'Outfit',sans-serif",
                    textTransform: "uppercase",
                    letterSpacing: "0.07em",
                  }}
                >
                  {isAr ? item.labelAr : item.labelEn}
                </span>
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: item.color,
                    fontFamily: "'Outfit',sans-serif",
                  }}
                >
                  {item.val}
                  {item.unit && (
                    <span
                      style={{
                        fontSize: 10,
                        marginInlineStart: 2,
                        color: "rgba(148,163,184,0.5)",
                      }}
                    >
                      {item.unit}
                    </span>
                  )}
                </span>
                {item.change !== 0 && (
                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      fontSize: 10,
                      color: up ? "#10B981" : dn ? "#EF4444" : "transparent",
                    }}
                  >
                    {up ? (
                      <TrendingUp size={9} />
                    ) : dn ? (
                      <TrendingDown size={9} />
                    ) : null}
                    {item.change !== 0 &&
                      `${Math.abs(item.change).toFixed(2)}%`}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        .ticker-scroll { animation: tickerScroll 32s linear infinite; }
        @keyframes tickerScroll { 0%{transform:translateX(0)} 100%{transform:translateX(-33.333%)} }
        @keyframes tickerPulse  { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(2);opacity:0} }
      `}</style>
    </div>
  );
}
