import { NextRequest, NextResponse } from "next/server";

export const revalidate = 600; // 10 minutes cache

/* ── Google News RSS queries (financial-only) ─────────────────────── */
const GNEWS_RSS_AR = [
  // Gold prices in Egypt
  "https://news.google.com/rss/search?q=%D8%A3%D8%B3%D8%B9%D8%A7%D8%B1+%D8%A7%D9%84%D8%B0%D9%87%D8%A8+%D9%85%D8%B5%D8%B1+%D8%B9%D9%8A%D8%A7%D8%B1+21&hl=ar&gl=EG&ceid=EG:ar",
  // Egypt economy and dollar
  "https://news.google.com/rss/search?q=%D8%A7%D9%82%D8%AA%D8%B5%D8%A7%D8%AF+%D9%85%D8%B5%D8%B1+%D8%A7%D9%84%D8%AF%D9%88%D9%84%D8%A7%D8%B1+%D8%A7%D9%84%D8%AC%D9%86%D9%8A%D9%87&hl=ar&gl=EG&ceid=EG:ar",
];

const GNEWS_RSS_EN = [
  // Gold price Egypt
  "https://news.google.com/rss/search?q=gold+price+egypt+economy+finance&hl=en&gl=EG&ceid=EG:en",
  // Egypt economy dollar
  "https://news.google.com/rss/search?q=egypt+economy+dollar+investment+finance&hl=en&gl=EG&ceid=EG:en",
];

/* ── XML helpers ─────────────────────────────────────────────────── */
function extractTagRaw(xml: string, tag: string): string {
  const match = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  return match ? match[1].trim() : "";
}

function decodeHtml(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/<[^>]+>/g, "") // strip html tags
    .trim();
}

interface ParsedItem {
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  description: string;
  image: null;
}

function parseGoogleNewsRSS(xml: string): ParsedItem[] {
  const items: string[] = [];
  let rest = xml;
  let idx: number;

  while ((idx = rest.indexOf("<item>")) !== -1) {
    const end = rest.indexOf("</item>", idx);
    if (end === -1) break;
    items.push(rest.slice(idx + 6, end));
    rest = rest.slice(end + 7);
  }

  return items
    .map((item): ParsedItem | null => {
      const rawTitle = extractTagRaw(item, "title");
      const rawLink = extractTagRaw(item, "link") || extractTagRaw(item, "guid");
      const pubDate = extractTagRaw(item, "pubDate");
      const sourceTag = item.match(/<source[^>]*>([^<]+)<\/source>/i);
      const sourceUrl = item.match(/<source[^>]*url="([^"]+)"/i);

      // Google News titles include " - Source Name" at the end
      // Extract: "Article Title - Source Name"
      let title = decodeHtml(rawTitle);
      let sourceName = sourceTag ? decodeHtml(sourceTag[1]) : "";

      // Remove " - Source Name" suffix from title if present
      if (sourceName && title.endsWith(`- ${sourceName}`)) {
        title = title.slice(0, -(sourceName.length + 3)).trim();
      }

      if (!title || !rawLink) return null;

      // Use the source URL's hostname as a readable source name if available
      if (!sourceName && sourceUrl?.[1]) {
        try {
          sourceName = new URL(sourceUrl[1]).hostname.replace("www.", "");
        } catch {
          sourceName = "News";
        }
      }

      let publishedAt: string;
      try {
        publishedAt = new Date(pubDate).toISOString();
      } catch {
        publishedAt = new Date().toISOString();
      }

      return {
        title,
        url: rawLink.trim(),
        source: sourceName,
        publishedAt,
        description: "",
        image: null,
      };
    })
    .filter((item): item is ParsedItem => item !== null && item.title.length > 5);
}

async function fetchRSS(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
      Accept: "application/rss+xml, application/xml, text/xml, */*",
      "Accept-Language": "ar,en;q=0.9",
    },
    next: { revalidate },
  });
  if (!res.ok) throw new Error(`RSS fetch failed: ${res.status} ${url}`);
  return res.text();
}

/* ── Static fallback ─────────────────────────────────────────────── */
const FALLBACK_AR = [
  {
    title: "عيار 21 يسجل أدنى مستوياته.. تراجع حاد في أسعار الذهب بمصر اليوم",
    description: "شهدت أسعار الذهب في مصر تراجعاً ملحوظاً مع تحركات الأسواق العالمية.",
    url: "https://www.zawya.com/ar/markets/commodities",
    source: "زاوية",
    publishedAt: new Date().toISOString(),
    image: null,
  },
  {
    title: "الدولار مقابل الجنيه المصري اليوم في البنوك",
    description: "أسعار صرف الدولار الأمريكي مقابل الجنيه المصري في البنوك والسوق الحرة.",
    url: "https://www.cbe.org.eg",
    source: "البنك المركزي المصري",
    publishedAt: new Date(Date.now() - 1800000).toISOString(),
    image: null,
  },
  {
    title: "البورصة المصرية تختتم تعاملاتها بتباين مؤشراتها الرئيسية",
    description: "أنهت البورصة المصرية جلستها بتباين مؤشراتها الرئيسية وسط تداولات متوسطة.",
    url: "https://egx.com.eg",
    source: "البورصة المصرية",
    publishedAt: new Date(Date.now() - 3600000).toISOString(),
    image: null,
  },
  {
    title: "صندوق النقد الدولي يرفع توقعاته لنمو الاقتصاد المصري",
    description: "رفع صندوق النقد الدولي توقعاته لمعدل نمو الاقتصاد المصري خلال العام الجاري.",
    url: "https://www.imf.org",
    source: "صندوق النقد الدولي",
    publishedAt: new Date(Date.now() - 7200000).toISOString(),
    image: null,
  },
  {
    title: "أسعار الفضة اليوم في مصر بعد تحركات الأسواق العالمية",
    description: "تتابع أسعار الفضة اليوم في السوق المصري مع آخر التحديثات.",
    url: "https://www.almasryalyoum.com",
    source: "المصري اليوم",
    publishedAt: new Date(Date.now() - 10800000).toISOString(),
    image: null,
  },
];

const FALLBACK_EN = [
  {
    title: "Egypt gold prices fall to lowest level in months",
    description: "Gold prices in Egypt declined sharply following global market movements.",
    url: "https://www.zawya.com/en/markets/commodities",
    source: "ZAWYA",
    publishedAt: new Date().toISOString(),
    image: null,
  },
  {
    title: "Egyptian Pound exchange rate vs US Dollar in banks today",
    description: "Latest USD/EGP exchange rates across major Egyptian banks.",
    url: "https://www.cbe.org.eg",
    source: "Central Bank of Egypt",
    publishedAt: new Date(Date.now() - 1800000).toISOString(),
    image: null,
  },
  {
    title: "Egyptian Exchange closes session mixed amid moderate trading",
    description: "The Egyptian Exchange ended the session with mixed indicators.",
    url: "https://egx.com.eg",
    source: "Egyptian Exchange",
    publishedAt: new Date(Date.now() - 3600000).toISOString(),
    image: null,
  },
  {
    title: "IMF raises Egypt's GDP growth forecast for current year",
    description: "The IMF has revised upward its growth estimate for the Egyptian economy.",
    url: "https://www.imf.org",
    source: "IMF",
    publishedAt: new Date(Date.now() - 7200000).toISOString(),
    image: null,
  },
  {
    title: "Gold & silver prices in Egypt track global market shifts",
    description: "Precious metals prices in Egypt follow international benchmark movements.",
    url: "https://english.ahram.org.eg",
    source: "Ahram Online",
    publishedAt: new Date(Date.now() - 10800000).toISOString(),
    image: null,
  },
];

/* ── GNews / NewsData types ──────────────────────────────────────── */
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

/* ── Main handler ─────────────────────────────────────────────────── */
export async function GET(req: NextRequest) {
  const lang = req.nextUrl.searchParams.get("lang") ?? "ar";
  const isAr = lang === "ar";
  const gnKey = process.env.NEXT_PUBLIC_GNEWS_API_KEY;
  const ndKey = process.env.NEXT_PUBLIC_NEWSDATA_API_KEY;

  /* 1️⃣  Google News RSS — always free, always financial, bilingual */
  const rssUrls = isAr ? GNEWS_RSS_AR : GNEWS_RSS_EN;
  const allArticles: ParsedItem[] = [];

  for (const url of rssUrls) {
    try {
      const xml = await fetchRSS(url);
      const items = parseGoogleNewsRSS(xml);
      allArticles.push(...items);
      if (allArticles.length >= 20) break;
    } catch (e) {
      console.warn(`[NEWS] Google RSS failed for ${url}:`, e);
    }
  }

  if (allArticles.length >= 4) {
    // Deduplicate by title similarity, sort by date, take top 10
    const seen = new Set<string>();
    const unique = allArticles
      .filter((a) => {
        const key = a.title.slice(0, 40).toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
      )
      .slice(0, 10);

    return NextResponse.json(unique);
  }

  /* 2️⃣  GNews API — financial query, paid but higher quality */
  if (gnKey) {
    try {
      const q = isAr
        ? "أسعار الذهب الاقتصاد مصر الدولار البورصة"
        : "gold price egypt economy finance dollar";
      const url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(q)}&lang=${isAr ? "ar" : "en"}&max=10&apikey=${gnKey}`;
      const r = await fetch(url, { next: { revalidate: 600 } });
      if (r.ok) {
        const d = await r.json() as { articles?: GNewsArticle[] };
        if (d.articles?.length) {
          return NextResponse.json(
            d.articles.map((a) => ({
              title: a.title ?? "",
              description: a.description ?? "",
              url: a.url ?? "#",
              source: a.source?.name ?? "Unknown",
              publishedAt: a.publishedAt ?? new Date().toISOString(),
              image: a.image ?? null,
            })),
          );
        }
      }
    } catch (e) {
      console.warn("[NEWS] GNews API failed:", e);
    }
  }

  /* 3️⃣  NewsData.io — financial/business category */
  if (ndKey) {
    try {
      const q = isAr ? "ذهب مصر اقتصاد دولار بورصة" : "gold egypt economy finance";
      const url = `https://newsdata.io/api/1/news?apikey=${ndKey}&q=${encodeURIComponent(q)}&language=${isAr ? "ar" : "en"}&category=business`;
      const r = await fetch(url, { next: { revalidate: 600 } });
      if (r.ok) {
        const d = await r.json() as { results?: NewsDataArticle[] };
        if (d.results?.length) {
          return NextResponse.json(
            d.results.slice(0, 10).map((a) => ({
              title: a.title ?? "",
              description: a.description ?? a.content?.slice(0, 200) ?? "",
              url: a.link ?? "#",
              source: a.source_id ?? "Unknown",
              publishedAt: a.pubDate ?? new Date().toISOString(),
              image: a.image_url ?? null,
            })),
          );
        }
      }
    } catch (e) {
      console.warn("[NEWS] NewsData failed:", e);
    }
  }

  /* 4️⃣  Static fallback — curated financial news */
  console.warn("[NEWS] All sources failed, using static fallback");
  return NextResponse.json(isAr ? FALLBACK_AR : FALLBACK_EN);
}
