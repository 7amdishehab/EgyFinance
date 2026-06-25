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

/* NYSE hours in Cairo time */
function getMarketStatus() {
  const now = new Date();
  const cairoHour = (now.getUTCHours() + 2) % 24;
  const cairoMin = now.getUTCMinutes();
  const cairoTime = cairoHour + cairoMin / 60;
  const dow = now.getUTCDay();
  const isWeekday = dow >= 1 && dow <= 5;
  return isWeekday && cairoTime >= 15.5 && cairoTime < 22;
}

interface IndexMeta {
  cap: string; capAr: string; color: string;
  rgbaBase: string; data: PricePoint[]; descEn: string; descAr: string;
}

const INDEX_META: Record<string, IndexMeta> = {
  SPY: {
    cap: "S&P 500 ETF", capAr: "صندوق S&P 500",
    color: "var(--blue)", rgbaBase: "rgba(59,130,246",
    data: spyMockData, descEn: "500 largest US companies", descAr: "أكبر 500 شركة أمريكية",
  },
  QQQ: {
    cap: "Nasdaq 100", capAr: "ناسداك 100",
    color: "var(--purple)", rgbaBase: "rgba(139,92,246",
    data: qqMockData, descEn: "Top tech & growth companies", descAr: "شركات التكنولوجيا والنمو",
  },
  DIA: {
    cap: "Dow Jones", capAr: "داو جونز",
    color: "var(--green)", rgbaBase: "rgba(16,185,129",
    data: diaMockData, descEn: "30 blue-chip industrial companies", descAr: "30 شركة صناعية كبرى",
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
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={fadeUp}>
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
          className={`mb-8 inline-flex items-center gap-2 rounded-full border px-[18px] py-2 text-[13px] font-semibold ${
            isOpen
              ? "border-[rgba(16,185,129,0.25)] bg-[color:var(--green-dim)] text-[color:var(--green)]"
              : "border-[rgba(239,68,68,0.25)] bg-[color:var(--red-dim)] text-[color:var(--red)]"
          }`}
        >
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{
              background: isOpen ? "var(--green)" : "var(--red)",
              boxShadow: `0 0 8px ${isOpen ? "var(--green)" : "var(--red)"}`,
            }}
          />
          {t(lang, isOpen ? "markets.open" : "markets.closed")}
        </div>

        {/* Index cards */}
        {isLoading && stocksData.length === 0 ? (
          <div className="mb-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => <SkeletonCard key={i} height={220} />)}
          </div>
        ) : (
          <motion.div
            variants={stagger(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="mb-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
          >
            {(["SPY", "QQQ", "DIA"] as const).map((sym) => {
              const stock = stocksData.find((s) => s.symbol === sym) ?? null;
              const meta = INDEX_META[sym];
              const color = meta.color;

              return (
                <motion.div
                  key={sym}
                  variants={fadeUp}
                  className="glass relative overflow-hidden p-6"
                  dir={isRtl ? "rtl" : "ltr"}
                  style={{
                    background: `linear-gradient(135deg, ${meta.rgbaBase},0.06), var(--bg-card))`,
                    borderColor: `${meta.rgbaBase},0.25)`,
                    textAlign: isRtl ? "right" : "left",
                  }}
                >
                  {/* Index name + exchange badge */}
                  <div className="mb-3.5 flex items-start justify-between">
                    <div>
                      <div className="text-[20px] font-extrabold text-[color:var(--text-1)]">{sym}</div>
                      <div className="mt-0.5 text-[12px] text-[color:var(--text-3)]">
                        {isRtl ? meta.capAr : meta.cap}
                      </div>
                    </div>
                    <span
                      className="rounded-full border px-[9px] py-[3px] text-[11px] font-semibold"
                      style={{
                        background: `${meta.rgbaBase},0.15)`,
                        color,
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
                      <div className="mb-2.5 text-[11px] text-[color:var(--text-3)]">USD</div>
                      <Badge value={stock.changePercent} />
                      <div className="mt-4 min-h-[1px] min-w-0">
                        <PriceChart data={meta.data} color={color} height={100} gradientId={`${sym}Area`} />
                      </div>
                      <div className="mt-2.5 text-[11px] text-[color:var(--text-3)]">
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

        {/* Market hours info card */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="glass p-[24px_28px]"
          dir={isRtl ? "rtl" : "ltr"}
          style={{ textAlign: isRtl ? "right" : "left" }}
        >
          <div className="mb-4 text-[13px] font-semibold text-[color:var(--text-2)]">
            {t(lang, "markets.hoursTitle")}
          </div>
          <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
            {[
              { labelEn: "Market Open (Cairo)", labelAr: "الافتتاح (القاهرة)", val: "15:30", color: "var(--green)" },
              { labelEn: "Market Close (Cairo)", labelAr: "الإغلاق (القاهرة)", val: "22:00", color: "var(--red)" },
              { labelEn: "Trading Days", labelAr: "أيام التداول", val: isRtl ? "الإثنين – الجمعة" : "Mon – Fri", color: "var(--blue)" },
              { labelEn: "Cairo Timezone", labelAr: "توقيت القاهرة", val: "EET (UTC+2)", color: "var(--gold)" },
            ].map((row) => (
              <div
                key={row.labelEn}
                className="rounded-[var(--r-sm)] border border-[color:var(--border-1)] bg-[color:var(--bg-card-2)] p-[14px_16px]"
              >
                <div className="mb-1.5 text-[11px] text-[color:var(--text-3)]">
                  {isRtl ? row.labelAr : row.labelEn}
                </div>
                <div className="num text-[16px] font-bold" style={{ color: row.color }}>
                  {row.val}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
