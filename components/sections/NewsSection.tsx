"use client";

import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { useMarketStore } from "@/store/marketStore";
import { useLangStore } from "@/store/langStore";
import { t } from "@/lib/i18n";
import { timeAgo } from "@/lib/format";
import SectionHeader from "@/components/ui/SectionHeader";
import SkeletonCard from "@/components/ui/SkeletonCard";
import { LottieNews } from "@/components/lottie/index";
import { fadeUp, stagger } from "@/lib/animations";
import type { NewsItem } from "@/types/market";

function SourceBadge({ source }: { source: string }) {
  return (
    <span
      style={{
        display: "inline-block",
        padding: "3px 10px",
        borderRadius: 99,
        background: "rgba(212,168,67,0.12)",
        border: "1px solid rgba(212,168,67,0.25)",
        color: "var(--gold)",
        fontSize: 11,
        fontWeight: 600,
        whiteSpace: "nowrap",
      }}
    >
      {source}
    </span>
  );
}

function FeaturedCard({ item, lang }: { item: NewsItem; lang: "ar" | "en" }) {
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="glass"
      style={{
        display: "flex",
        flexDirection: "column",
        textDecoration: "none",
        overflow: "hidden",
        marginBottom: 20,
        minHeight: 220,
        borderTop: "2px solid var(--border-gold)",
      }}
    >
      <div
        style={{
          padding: "28px 32px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <SourceBadge source={item.source} />
          <span style={{ fontSize: 12, color: "var(--text-3)" }}>
            {timeAgo(item.publishedAt, lang)}
          </span>
        </div>

        <h2
          style={{
            fontSize: "1.2rem",
            fontWeight: 800,
            color: "var(--text-1)",
            lineHeight: 1.45,
            margin: 0,
          }}
        >
          {item.title}
        </h2>

        {item.description && (
          <p
            style={{
              fontSize: 14,
              color: "var(--text-3)",
              lineHeight: 1.7,
              margin: 0,
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {item.description}
          </p>
        )}

        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            color: "var(--gold)",
            fontWeight: 600,
            fontSize: 13,
            marginTop: "auto",
          }}
        >
          {t(lang, "ui.readMore")}
          <ExternalLink size={13} />
        </div>
      </div>
    </a>
  );
}

function NewsCard({ item, lang }: { item: NewsItem; lang: "ar" | "en" }) {
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="glass"
      style={{
        display: "flex",
        flexDirection: "column",
        textDecoration: "none",
        overflow: "hidden",
        height: "100%",
        transition: "border-color var(--t-fast), transform var(--t-fast)",
        borderTop: "2px solid var(--border-gold)",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLAnchorElement).style.borderColor =
          "var(--border-gold)";
        (e.currentTarget as HTMLAnchorElement).style.transform =
          "translateY(-2px)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLAnchorElement).style.borderColor = "";
        (e.currentTarget as HTMLAnchorElement).style.transform = "";
      }}
    >
      <div
        style={{
          padding: "16px 18px",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          flex: 1,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <SourceBadge source={item.source} />
          <span style={{ fontSize: 11, color: "var(--text-3)" }}>
            {timeAgo(item.publishedAt, lang)}
          </span>
        </div>

        <h3
          style={{
            fontSize: "1rem",
            fontWeight: 700,
            color: "var(--text-1)",
            lineHeight: 1.5,
            margin: 0,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {item.title}
        </h3>

        {item.description && (
          <p
            style={{
              fontSize: 13,
              color: "var(--text-3)",
              lineHeight: 1.6,
              margin: 0,
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {item.description}
          </p>
        )}

        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            color: "var(--gold)",
            fontWeight: 600,
            fontSize: 12,
            marginTop: "auto",
            paddingTop: 8,
          }}
        >
          {t(lang, "ui.readMore")}
          <ExternalLink size={12} />
        </div>
      </div>
    </a>
  );
}

export default function NewsSection() {
  const { newsData, isLoading } = useMarketStore();
  const lang = useLangStore((s) => s.lang);

  const featured = newsData[0] ?? null;
  const rest = newsData.slice(1);

  return (
    <section
      id="news"
      className="section-wrap"
      style={{
        background:
          "linear-gradient(180deg, transparent, rgba(212,168,67,0.02), transparent)",
      }}
    >
      <div className="container">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUp}
        >
          <SectionHeader
            titleAr="آخر الأخبار المالية"
            titleEn="Latest Financial News"
            subtitleAr="أحدث أخبار الاقتصاد والمال"
            subtitleEn="Latest economy & finance news"
            lang={lang}
            icon={<LottieNews size={52} />}
          />
        </motion.div>

        {isLoading && newsData.length === 0 && (
          <>
            <SkeletonCard
              height={220}
              style={{ marginBottom: 20, borderRadius: "var(--r-lg)" }}
            />
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: 20,
              }}
              className="news-grid"
            >
              {[0, 1, 2].map((i) => (
                <SkeletonCard key={i} height={300} />
              ))}
            </div>
          </>
        )}

        {!isLoading && newsData.length === 0 && (
          <div
            className="glass"
            style={{
              padding: "60px 40px",
              textAlign: "center",
              color: "var(--text-3)",
            }}
          >
            <LottieNews size={64} />
            <p style={{ marginTop: 16 }}>{t(lang, "ui.noNews")}</p>
          </div>
        )}

        {newsData.length > 0 && (
          <motion.div
            variants={stagger(0.06)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
          >
            {featured && (
              <motion.div variants={fadeUp}>
                <FeaturedCard item={featured} lang={lang} />
              </motion.div>
            )}

            {rest.length > 0 && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: 20,
                }}
                className="news-grid"
              >
                {rest.map((item, i) => (
                  <motion.div
                    key={i}
                    variants={fadeUp}
                    style={{ height: "100%" }}
                  >
                    <NewsCard item={item} lang={lang} />
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>

      <style>{`
        @media (max-width: 640px) {
          .news-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}
