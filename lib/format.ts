import type { Lang } from "@/store/langStore";

const AR = "ar-EG";
const EN = "en-US";

export const fmtPrice = (v: number, lang: Lang, dec = 2): string =>
  v.toLocaleString(lang === "ar" ? AR : EN, {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  });

/** @deprecated use fmtPrice */
export const formatPrice = fmtPrice;

export const fmtPct = (v: number, lang: Lang): string => {
  const s = Math.abs(v).toLocaleString(lang === "ar" ? AR : EN, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return (v >= 0 ? "+" : "-") + s + "%";
};

/** @deprecated use fmtPct */
export const formatPercent = fmtPct;

export const fmtInt = (v: number, lang: Lang): string =>
  Math.round(v).toLocaleString(lang === "ar" ? AR : EN);

export const timeAgo = (d: string | Date, lang: Lang): string => {
  const diff = Date.now() - new Date(d).getTime();
  const m = Math.floor(diff / 60000);

  if (lang === "ar") {
    if (m < 1)  return "منذ لحظات";
    if (m < 60) return `منذ ${m} دقيقة`;
    const h = Math.floor(m / 60);
    if (h < 24) return `منذ ${h} ساعة`;
    return `منذ ${Math.floor(h / 24)} يوم`;
  }

  if (m < 1)  return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};
