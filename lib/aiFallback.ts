export type MarketContext = {
  goldData?: {
    pricePerGram?: {
      k24?: number | null;
      k21?: number | null;
      k18?: number | null;
    };
    changePercent?: number | null;
  };
  gold?: {
    pricePerGram?: {
      k24?: number | null;
      k21?: number | null;
      k18?: number | null;
    };
    changePercent?: number | null;
  };
  silverData?: {
    pricePerGram?: number | { k24?: number | null } | null;
    changePercent?: number | null;
  };
  silver?: {
    pricePerGram?: number | { k24?: number | null } | null;
    changePercent?: number | null;
  };
  currencyData?: {
    egpRates?: Record<string, number>;
    rates?: Record<string, number> | Array<{
      code?: string;
      rate_vs_egp?: number | null;
    }>;
  };
  currency?: {
    egpRates?: Record<string, number>;
    rates?: Record<string, number> | Array<{
      code?: string;
      rate_vs_egp?: number | null;
    }>;
  };
  stocksData?: Array<{
    symbol?: string;
    price?: number | null;
    changePercent?: number | null;
  }>;
  stocks?: Array<{
    symbol?: string;
    price?: number | null;
    changePercent?: number | null;
  }>;
  newsData?: Array<{
    title?: string;
  }>;
  news?: Array<{
    title?: string;
  }>;
};

function isArabicText(text: string) {
  return /[\u0600-\u06FF]/.test(text);
}

function formatNumber(value?: number | null, digits = 2) {
  if (value == null || Number.isNaN(value)) return "—";
  return value.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function getRate(currencyData: MarketContext["currencyData"], code: string) {
  if (currencyData?.egpRates?.[code] != null) {
    return currencyData.egpRates[code];
  }
  const rates = currencyData?.rates;
  if (Array.isArray(rates)) {
    return rates.find((rate) => rate.code === code)?.rate_vs_egp ?? null;
  }
  return null;
}

function normalizeContext(context: MarketContext) {
  return {
    goldData: context.goldData ?? context.gold ?? {},
    silverData: context.silverData ?? context.silver ?? {},
    currencyData: context.currencyData ?? context.currency ?? {},
    stocksData: context.stocksData ?? context.stocks ?? [],
    newsData: context.newsData ?? context.news ?? [],
  };
}

function getSilverPrice(silverData: MarketContext["silverData"]) {
  const price = silverData?.pricePerGram;
  if (typeof price === "number") return price;
  return price?.k24 ?? null;
}

function getHeadlineSignals(context: MarketContext) {
  const goldChange = Number(context.goldData?.changePercent ?? 0);
  const silverChange = Number(context.silverData?.changePercent ?? 0);
  const stockChanges = (context.stocksData ?? []).map((stock) => Number(stock.changePercent ?? 0));
  const stockAverage = stockChanges.length
    ? stockChanges.reduce((sum, value) => sum + value, 0) / stockChanges.length
    : 0;
  return goldChange + silverChange + stockAverage;
}

export function createFallbackChatReply(message: string, context: MarketContext) {
  const normalized = normalizeContext(context);
  const arabic = isArabicText(message);
  const lower = message.toLowerCase();
  const gold24 = normalized.goldData?.pricePerGram?.k24;
  const gold21 = normalized.goldData?.pricePerGram?.k21;
  const gold18 = normalized.goldData?.pricePerGram?.k18;
  const silver = getSilverPrice(normalized.silverData);
  const usd = getRate(normalized.currencyData, "USD");
  const eur = getRate(normalized.currencyData, "EUR");
  const gbp = getRate(normalized.currencyData, "GBP");

  const mentionsGold = /gold|ذهب|gold price|سعر الذهب/.test(lower);
  const mentionsDollar = /usd|dollar|دولار/.test(lower);
  const mentionsCurrency = /currency|عملات|exchange|exchange rate|دولار|يورو|جنيه/.test(lower);
  const mentionsNews = /news|أخبار|خبر/.test(lower);

  if (arabic) {
    if (mentionsGold) {
      return `آخر سعر متاح للذهب عيار 24 هو ${formatNumber(gold24)} جنيه للجرام، وعيار 21 عند ${formatNumber(gold21)}، وعيار 18 عند ${formatNumber(gold18)}. التغير اليومي ${formatNumber(context.goldData?.changePercent, 2)}%.`;
    }

    if (mentionsDollar || mentionsCurrency) {
      return `آخر أسعار العملات المتاحة: الدولار ${formatNumber(usd)} جنيه، اليورو ${formatNumber(eur)} جنيه، والجنيه الإسترليني ${formatNumber(gbp)} جنيه. يمكنني تلخيص بقية العملات إذا رغبت.`;
    }

    if (mentionsNews) {
      const titles = normalized.newsData.slice(0, 3).map((item) => item.title).filter(Boolean);
      return titles.length
        ? `أحدث العناوين المتاحة: ${titles.join("، ")}.`
        : "لا توجد أخبار متاحة الآن في البيانات الحالية.";
    }

    return `المساعد الذكي غير متاح مؤقتاً، لكن آخر البيانات المتاحة هي: الذهب عيار 24 عند ${formatNumber(gold24)} جنيه، الدولار عند ${formatNumber(usd)} جنيه، والفضة عند ${formatNumber(silver)} جنيه. إذا أردت أستطيع تلخيص السوق أو تحليل أصل محدد الآن.`;
  }

  if (mentionsGold) {
    return `Latest gold data: 24K is EGP ${formatNumber(gold24)}, 21K is EGP ${formatNumber(gold21)}, and 18K is EGP ${formatNumber(gold18)} per gram. Daily change is ${formatNumber(context.goldData?.changePercent, 2)}%.`;
  }

  if (mentionsDollar || mentionsCurrency) {
    return `Latest FX snapshot: USD/EGP ${formatNumber(usd)}, EUR/EGP ${formatNumber(eur)}, and GBP/EGP ${formatNumber(gbp)}. I can summarize more currencies if you want.`;
  }

  if (mentionsNews) {
    const titles = (context.newsData ?? []).slice(0, 3).map((item) => item.title).filter(Boolean);
    return titles.length
      ? `Latest headlines: ${titles.join("; ")}.`
      : "No news items are available in the current data snapshot.";
  }

  return `The AI assistant is temporarily unavailable, but the latest snapshot shows gold 24K at EGP ${formatNumber(gold24)}, USD at EGP ${formatNumber(usd)}, and silver at EGP ${formatNumber(silver)}.`;
}

export function createFallbackDailyReport(context: MarketContext) {
  const normalized = normalizeContext(context);
  const gold24 = normalized.goldData?.pricePerGram?.k24 ?? null;
  const gold21 = normalized.goldData?.pricePerGram?.k21 ?? null;
  const gold18 = normalized.goldData?.pricePerGram?.k18 ?? null;
  const silver = getSilverPrice(normalized.silverData);
  const usd = getRate(normalized.currencyData, "USD");
  const eur = getRate(normalized.currencyData, "EUR");
  const gbp = getRate(normalized.currencyData, "GBP");
  const signal = getHeadlineSignals(normalized);

  const sentiment = signal > 0.15 ? "bullish" : signal < -0.15 ? "bearish" : "neutral";
  const sentimentAr = sentiment === "bullish" ? "إيجابي" : sentiment === "bearish" ? "سلبي" : "محايد";
  const topNews = normalized.newsData.slice(0, 3).map((item) => item.title).filter(Boolean);
  const topStocks = normalized.stocksData.slice(0, 3);

  return {
    sentiment,
    sentiment_ar: sentimentAr,
    dailyReport: {
      headline_ar: "تقرير يومي مختصر للأسواق المصرية",
      headline_en: "Daily market snapshot",
      summary_ar:
        `الذهب عيار 24 عند ${formatNumber(gold24)} جنيه للجرام، وعيار 21 عند ${formatNumber(gold21)}، وعيار 18 عند ${formatNumber(gold18)}. ` +
        `الفضة مستقرة قرب ${formatNumber(silver)} جنيه للجرام، بينما الدولار يسجل ${formatNumber(usd)} جنيه.`,
      summary_en:
        `Gold 24K is around EGP ${formatNumber(gold24)} per gram, with 21K at EGP ${formatNumber(gold21)} and 18K at EGP ${formatNumber(gold18)}. ` +
        `Silver is near EGP ${formatNumber(silver)} per gram, while USD/EGP stands at ${formatNumber(usd)}.`,
      keyPoints_ar: [
        `الذهب عيار 24: ${formatNumber(gold24)} جنيه`,
        `الدولار: ${formatNumber(usd)} جنيه`,
        `اليورو: ${formatNumber(eur)} جنيه`,
        `الجنيه الإسترليني: ${formatNumber(gbp)} جنيه`,
      ],
      keyPoints_en: [
        `Gold 24K: EGP ${formatNumber(gold24)}`,
        `USD/EGP: ${formatNumber(usd)}`,
        `EUR/EGP: ${formatNumber(eur)}`,
        `GBP/EGP: ${formatNumber(gbp)}`,
      ],
      goldAnalysis_ar:
        `أسعار الذهب تشير إلى مستوى تداول ${sentimentAr === "إيجابي" ? "قوي" : sentimentAr === "سلبي" ? "حذر" : "متوازن"} مع 24K عند ${formatNumber(gold24)} و21K عند ${formatNumber(gold21)}.`,
      currencyAnalysis_ar:
        `سلة العملات الرئيسية تُظهر الدولار عند ${formatNumber(usd)} جنيه، واليورو عند ${formatNumber(eur)}، والجنيه الإسترليني عند ${formatNumber(gbp)}.`,
      recommendation_ar:
        sentiment === "bullish"
          ? "المتابعة على الاتجاه الحالي مع مراقبة أي تسارع في أسعار الذهب والعملات."
          : sentiment === "bearish"
            ? "التحرك بحذر ومراجعة مستويات الدعم قبل اتخاذ أي قرار."
            : "الأسواق تبدو متوازنة نسبيًا، والمتابعة اليومية تظل الخيار الأفضل.",
    },
    topNews,
    topStocks,
  };
}