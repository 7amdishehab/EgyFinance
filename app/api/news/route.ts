import { NextRequest, NextResponse } from "next/server";
export const revalidate = 1800;

const FALLBACK_AR = [
  { title: "أسعار الذهب ترتفع مع تراجع الدولار عالمياً", description: "سجّل الذهب ارتفاعاً في الأسواق الدولية مع تراجع مؤشر الدولار الأمريكي.", url: "https://www.reuters.com/arabic", source: "Reuters عربي", publishedAt: new Date().toISOString(), image: null },
  { title: "الجنيه المصري يستقر أمام الدولار في تعاملات اليوم", description: "استقر سعر صرف الجنيه المصري مقابل الدولار في البنوك المصرية.", url: "https://www.cbe.org.eg", source: "البنك المركزي", publishedAt: new Date(Date.now() - 3600000).toISOString(), image: null },
  { title: "البنوك المصرية تعلن أسعار الذهب للعملاء", description: "أعلنت البنوك المصرية عن أسعار الذهب للبيع والشراء خلال تعاملات الأسبوع الجاري.", url: "https://www.bim.gov.eg", source: "وزارة الاستثمار", publishedAt: new Date(Date.now() - 7200000).toISOString(), image: null },
  { title: "مؤشرات الأسواق الأمريكية تتعافى بعد تراجعات حادة", description: "ارتفعت مؤشرات وول ستريت الرئيسية في نهاية جلسة تداول متقلبة.", url: "https://www.bloomberg.com", source: "Bloomberg", publishedAt: new Date(Date.now() - 10800000).toISOString(), image: null },
];

const FALLBACK_EN = [
  { title: "Gold prices rise as dollar weakens globally", description: "Gold recorded gains in international markets as the US Dollar Index declined.", url: "https://www.reuters.com", source: "Reuters", publishedAt: new Date().toISOString(), image: null },
  { title: "Egyptian Pound holds steady against Dollar", description: "The Egyptian Pound exchange rate remained stable against the US Dollar in local banks.", url: "https://www.cbe.org.eg", source: "Central Bank of Egypt", publishedAt: new Date(Date.now() - 3600000).toISOString(), image: null },
  { title: "Global markets recover after sharp declines", description: "Wall Street's major indices rebounded in a volatile trading session.", url: "https://www.bloomberg.com", source: "Bloomberg", publishedAt: new Date(Date.now() - 7200000).toISOString(), image: null },
  { title: "IMF upgrades Egypt's economic growth forecast", description: "The International Monetary Fund revised Egypt's growth forecast upward citing strong reforms.", url: "https://www.imf.org", source: "IMF", publishedAt: new Date(Date.now() - 10800000).toISOString(), image: null },
];

type GNewsArticle = {
  title?: string;
  description?: string;
  url?: string;
  source?: { name?: string };
  publishedAt?: string;
  image?: string | null;
};

type NewsDataArticle = {
  title?: string;
  description?: string;
  content?: string;
  link?: string;
  source_id?: string;
  pubDate?: string;
  image_url?: string | null;
};

export async function GET(req: NextRequest) {
  const lang = req.nextUrl.searchParams.get("lang") ?? "ar";
  const isAr = lang === "ar";
  const gnKey = process.env.NEXT_PUBLIC_GNEWS_API_KEY;
  const ndKey = process.env.NEXT_PUBLIC_NEWSDATA_API_KEY;

  /* Try GNews */
  if (gnKey) {
    try {
      const q = isAr ? "ذهب اقتصاد مصر عملة" : "gold egypt economy finance dollar";
      const url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(q)}&lang=${isAr ? "ar" : "en"}&max=10&apikey=${gnKey}`;
      const r = await fetch(url, { next: { revalidate: 1800 } });
      if (r.ok) {
        const d = await r.json();
        if (d.articles?.length) {
          return NextResponse.json(
            d.articles.map((a: GNewsArticle) => ({
              title: a.title ?? "",
              description: a.description ?? "",
              url: a.url ?? "#",
              source: a.source?.name ?? "Unknown",
              publishedAt: a.publishedAt ?? new Date().toISOString(),
              image: a.image ?? null,
            }))
          );
        }
      }
    } catch (e) {
      console.warn("[NEWS] GNews failed:", e);
    }
  }

  /* Try NewsData */
  if (ndKey) {
    try {
      const q = isAr ? "ذهب مصر اقتصاد" : "gold egypt economy";
      const url = `https://newsdata.io/api/1/news?apikey=${ndKey}&q=${encodeURIComponent(q)}&language=${isAr ? "ar" : "en"}&category=business`;
      const r = await fetch(url, { next: { revalidate: 1800 } });
      if (r.ok) {
        const d = await r.json();
        if (d.results?.length) {
          return NextResponse.json(
            d.results.slice(0, 10).map((a: NewsDataArticle) => ({
              title: a.title ?? "",
              description: a.description ?? a.content?.slice(0, 200) ?? "",
              url: a.link ?? "#",
              source: a.source_id ?? "Unknown",
              publishedAt: a.pubDate ?? new Date().toISOString(),
              image: a.image_url ?? null,
            }))
          );
        }
      }
    } catch (e) {
      console.warn("[NEWS] NewsData failed:", e);
    }
  }

  /* Static fallback — always works */
  return NextResponse.json(isAr ? FALLBACK_AR : FALLBACK_EN);
}
