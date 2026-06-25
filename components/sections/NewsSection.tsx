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
    <span className="inline-block whitespace-nowrap rounded-full border border-[rgba(212,168,67,0.25)] bg-[rgba(212,168,67,0.12)] px-2.5 py-[3px] text-[11px] font-semibold text-[color:var(--gold)]">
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
      className="glass mb-5 flex min-h-[220px] flex-col overflow-hidden text-no-underline border-t-2 border-t-[color:var(--border-gold)] transition-all duration-200 hover:-translate-y-1"
      style={{ textDecoration: "none" }}
    >
      <div className="flex flex-col gap-3 p-[28px_32px]">
        <div className="flex flex-wrap items-center gap-2.5">
          <SourceBadge source={item.source} />
          <span className="text-[12px] text-[color:var(--text-3)]">{timeAgo(item.publishedAt, lang)}</span>
        </div>

        <h2 className="m-0 text-[1.2rem] font-extrabold leading-[1.45] text-[color:var(--text-1)]">
          {item.title}
        </h2>

        {item.description && (
          <p
            className="m-0 text-[14px] leading-[1.7] text-[color:var(--text-3)]"
            style={{ display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}
          >
            {item.description}
          </p>
        )}

        <div className="mt-auto inline-flex items-center gap-1.5 text-[13px] font-semibold text-[color:var(--gold)]">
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
      className="glass flex h-full flex-col overflow-hidden border-t-2 border-t-[color:var(--border-gold)] transition-all duration-200 hover:-translate-y-0.5"
      style={{ textDecoration: "none" }}
    >
      <div className="flex flex-1 flex-col gap-2 p-[16px_18px]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SourceBadge source={item.source} />
          <span className="text-[11px] text-[color:var(--text-3)]">{timeAgo(item.publishedAt, lang)}</span>
        </div>

        <h3
          className="m-0 text-[1rem] font-bold leading-[1.5] text-[color:var(--text-1)]"
          style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}
        >
          {item.title}
        </h3>

        {item.description && (
          <p
            className="m-0 text-[13px] leading-[1.6] text-[color:var(--text-3)]"
            style={{ display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}
          >
            {item.description}
          </p>
        )}

        <div className="mt-auto inline-flex items-center gap-[5px] pt-2 text-[12px] font-semibold text-[color:var(--gold)]">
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
      style={{ background: "linear-gradient(180deg, transparent, rgba(212,168,67,0.02), transparent)" }}
    >
      <div className="container">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={fadeUp}>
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
            <SkeletonCard height={220} />
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {[0, 1, 2].map((i) => <SkeletonCard key={i} height={300} />)}
            </div>
          </>
        )}

        {!isLoading && newsData.length === 0 && (
          <div className="glass p-[60px_40px] text-center text-[color:var(--text-3)]">
            <LottieNews size={64} />
            <p className="mt-4">{t(lang, "ui.noNews")}</p>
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
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {rest.map((item, i) => (
                  <motion.div key={i} variants={fadeUp} className="h-full">
                    <NewsCard item={item} lang={lang} />
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </section>
  );
}
