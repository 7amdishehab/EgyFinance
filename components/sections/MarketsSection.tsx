"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { useMarketStore } from "@/store/marketStore";
import { useLangStore } from "@/store/langStore";
import { t } from "@/lib/i18n";
import AnimatedNumber from "@/components/ui/AnimatedNumber";
import Badge from "@/components/ui/Badge";
import PriceChart from "@/components/ui/PriceChart";
import SectionHeader from "@/components/ui/SectionHeader";
import SkeletonCard from "@/components/ui/SkeletonCard";
import { LottieMarkets } from "@/components/lottie/index";
import { spyMockData, qqMockData, diaMockData } from "@/lib/mockData";
import { fadeUp, stagger } from "@/lib/animations";
import type { PricePoint } from "@/lib/mockData";

/* NYSE hours in Cairo time (EET = UTC+2, EDT trading = 15:30–22:00 Cairo) */
function getMarketStatus() {
  const now = new Date();
  const cairoHour = (now.getUTCHours() + 2) % 24;
  const cairoMin = now.getUTCMinutes();
  const cairoTime = cairoHour + cairoMin / 60;
  const dow = now.getUTCDay(); // 0=Sun, 6=Sat
  const isWeekday = dow >= 1 && dow <= 5;
  return isWeekday && cairoTime >= 15.5 && cairoTime < 22;
}

interface IndexMeta {
  cap: string;
  capAr: string;
  color: string;
  rgbaBase: string;
  data: PricePoint[];
  descEn: string;
  descAr: string;
}

const INDEX_META: Record<string, IndexMeta> = {
  SPY: {
    cap: "S&P 500 ETF",
    capAr: "صندوق S&P 500",
    color: "var(--blue)",
    rgbaBase: "rgba(59,130,246",
    data: spyMockData,
    descEn: "500 largest US companies",
    descAr: "أكبر 500 شركة أمريكية",
  },
  QQQ: {
    cap: "Nasdaq 100",
    capAr: "ناسداك 100",
    color: "var(--purple)",
    rgbaBase: "rgba(139,92,246",
    data: qqMockData,
    descEn: "Top tech & growth companies",
    descAr: "شركات التكنولوجيا والنمو",
  },
  DIA: {
    cap: "Dow Jones",
    capAr: "داو جونز",
    color: "var(--green)",
    rgbaBase: "rgba(16,185,129",
    data: diaMockData,
    descEn: "30 blue-chip industrial companies",
    descAr: "30 شركة صناعية كبرى",
  },
};

export default function MarketsSection() {
  const { stocksData, isLoading } = useMarketStore();
  const lang = useLangStore((s) => s.lang);
  const isRtl = lang === "ar";
  const isOpen = useMemo(() => getMarketStatus(), []);

  return (
    <section id="markets" className="section-wrap">
      <div className="container">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUp}
        >
          <SectionHeader
            titleAr="الأسواق العالمية"
            titleEn="Global Markets"
            subtitleAr="مؤشرات الأسواق المالية الكبرى"
            subtitleEn="Major financial market indices"
            lang={lang}
            icon={<LottieMarkets size={52} />}
          />
        </motion.div>

        {/* Market status banner */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 18px",
            borderRadius: 100,
            background: isOpen ? "var(--green-dim)" : "var(--red-dim)",
            border: `1px solid ${isOpen ? "rgba(16,185,129,0.25)" : "rgba(239,68,68,0.25)"}`,
            marginBottom: 32,
            fontSize: 13,
            fontWeight: 600,
            color: isOpen ? "var(--green)" : "var(--red)",
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: isOpen ? "var(--green)" : "var(--red)",
              display: "inline-block",
              boxShadow: `0 0 8px ${isOpen ? "var(--green)" : "var(--red)"}`,
            }}
          />
          {t(lang, isOpen ? "markets.open" : "markets.closed")}
        </div>

        {/* Index cards */}
        {isLoading && stocksData.length === 0 ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 20,
              marginBottom: 40,
            }}
            className="markets-grid"
          >
            {[0, 1, 2].map((i) => (
              <SkeletonCard key={i} height={220} />
            ))}
          </div>
        ) : (
          <motion.div
            variants={stagger(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 20,
              marginBottom: 40,
            }}
            className="markets-grid"
          >
            {(["SPY", "QQQ", "DIA"] as const).map((sym, i) => {
              const stock = stocksData.find((s) => s.symbol === sym) ?? null;
              const meta = INDEX_META[sym];
              const color = meta.color;

              return (
                <motion.div
                  key={sym}
                  variants={fadeUp}
                  className="glass"
                  dir={isRtl ? "rtl" : "ltr"}
                  style={{
                    padding: "24px",
                    background: `linear-gradient(135deg, ${meta.rgbaBase},0.06), var(--bg-card))`,
                    borderColor: `${meta.rgbaBase},0.25)`,
                    position: "relative",
                    overflow: "hidden",
                    textAlign: isRtl ? "right" : "left",
                  }}
                >
                  {/* Index name + exchange badge */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      marginBottom: 14,
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontWeight: 800,
                          fontSize: 20,
                          color: "var(--text-1)",
                        }}
                      >
                        {sym}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "var(--text-3)",
                          marginTop: 2,
                        }}
                      >
                        {isRtl ? meta.capAr : meta.cap}
                      </div>
                    </div>
                    <span
                      style={{
                        padding: "3px 9px",
                        borderRadius: 99,
                        background: `${meta.rgbaBase},0.15)`,
                        color: color,
                        fontSize: 11,
                        fontWeight: 600,
                        border: `1px solid ${meta.rgbaBase},0.25)`,
                      }}
                    >
                      NYSE
                    </span>
                  </div>

                  {/* Price */}
                  {stock ? (
                    <>
                      <AnimatedNumber
                        value={stock.price}
                        lang="en"
                        decimals={2}
                        style={{ fontSize: 30, fontWeight: 900, color }}
                      />
                      <div
                        style={{
                          fontSize: 11,
                          color: "var(--text-3)",
                          marginBottom: 10,
                        }}
                      >
                        USD
                      </div>
                      <Badge value={stock.changePercent} />

                      {/* Mini chart */}
                      <div style={{ marginTop: 16, minWidth: 0, minHeight: 1 }}>
                        <PriceChart
                          data={meta.data}
                          color={color}
                          height={100}
                          gradientId={`${sym}Area`}
                        />
                      </div>

                      {/* Description */}
                      <div
                        style={{
                          fontSize: 11,
                          color: "var(--text-3)",
                          marginTop: 10,
                        }}
                      >
                        {isRtl ? meta.descAr : meta.descEn}
                      </div>
                    </>
                  ) : (
                    <SkeletonCard height={180} />
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* Market hours info card (full width) */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="glass"
          dir={isRtl ? "rtl" : "ltr"}
          style={{ padding: "24px 28px", textAlign: isRtl ? "right" : "left" }}
        >
          <div
            style={{
              fontSize: 13,
              color: "var(--text-2)",
              fontWeight: 600,
              marginBottom: 16,
            }}
          >
            {t(lang, "markets.hoursTitle")}
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: 16,
            }}
          >
            {[
              {
                labelEn: "Market Open (Cairo)",
                labelAr: "الافتتاح (القاهرة)",
                val: "15:30",
                color: "var(--green)",
              },
              {
                labelEn: "Market Close (Cairo)",
                labelAr: "الإغلاق (القاهرة)",
                val: "22:00",
                color: "var(--red)",
              },
              {
                labelEn: "Trading Days",
                labelAr: "أيام التداول",
                val: isRtl ? "الإثنين – الجمعة" : "Mon – Fri",
                color: "var(--blue)",
              },
              {
                labelEn: "Cairo Timezone",
                labelAr: "توقيت القاهرة",
                val: "EET (UTC+2)",
                color: "var(--gold)",
              },
            ].map((row) => (
              <div
                key={row.labelEn}
                style={{
                  padding: "14px 16px",
                  background: "var(--bg-card-2)",
                  borderRadius: "var(--r-sm)",
                  border: "1px solid var(--border-1)",
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    color: "var(--text-3)",
                    marginBottom: 6,
                  }}
                >
                  {isRtl ? row.labelAr : row.labelEn}
                </div>
                <div
                  className="num"
                  style={{ fontSize: 16, fontWeight: 700, color: row.color }}
                >
                  {row.val}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <style>{`
        @media (max-width: 860px) {
          .markets-grid { grid-template-columns: 1fr !important; }
        }
        @media (min-width: 861px) and (max-width: 1100px) {
          .markets-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>
    </section>
  );
}
