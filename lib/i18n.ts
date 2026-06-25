export type Lang = "ar" | "en";

export const translations = {
  ar: {
    nav: {
      home: "الرئيسية",
      gold: "الذهب",
      currency: "العملات",
      markets: "الأسواق",
      news: "الأخبار",
      assistant: "المساعد",
    },
    hero: {
      badge: "متابعة مباشرة للأسواق المالية المصرية",
      titleLine1: "تتبّع السوق المصري",
      titleLine2: "لحظةً بلحظة",
      subtitle:
        "أسعار الذهب والعملات والأسواق العالمية — كل البيانات في مكان واحد",
      gold21k: "ذهب عيار ٢١",
      usdRate: "الدولار الأمريكي",
      marketMood: "مزاج السوق",
      egpPerGram: "جنيه/جرام",
      egyptianPound: "جنيه مصري",
      aiAnalysis: "تحليل ذكاء اصطناعي",
    },
    sections: {
      goldTitle: "أسعار الذهب والمعادن",
      goldSub: "أسعار محدّثة بشكل دوري من السوق المصري",
      currencyTitle: "أسعار العملات",
      currencySub: "مقارنة العملات مقابل الجنيه المصري",
      marketsTitle: "الأسواق العالمية",
      marketsSub: "مؤشرات الأسواق المالية الكبرى",
      newsTitle: "آخر الأخبار المالية",
      newsSub: "أحدث أخبار الاقتصاد والمال",
    },
    gold: {
      k24: "عيار ٢٤",
      k22: "عيار ٢٢",
      k21: "عيار ٢١",
      k18: "عيار ١٨",
      k14: "عيار ١٤",
      silver: "الفضة",
      perOunce: "للأوقية",
      egpPerGram: "جنيه/جرام",
      chartTitle: "مسار سعر عيار ٢١ (٣٠ يوم)",
      intlPrice: "سعر الأوقية الدولي",
      goldUsdRatio: "الذهب / الدولار",
      lastUpdated: "آخر تحديث",
    },
    currency: {
      converter: "محوّل العملات",
      usdLabel: "USD → EGP",
      egyptianPound: "جنيه مصري",
      oneEquals: "١ {from} = {rate} {to}",
    },
    currencies: {
      EUR: "يورو أوروبي",
      GBP: "جنيه إسترليني",
      SAR: "ريال سعودي",
      AED: "درهم إماراتي",
      KWD: "دينار كويتي",
      TRY: "ليرة تركية",
      CNY: "يوان صيني",
      JPY: "ين ياباني",
    },
    markets: {
      closed: "السوق مغلق حالياً — يفتح الإثنين",
      open: "السوق مفتوح الآن",
      hoursTitle: "مواعيد السوق الأمريكي بتوقيت القاهرة",
      spyCap: "S&P 500 — 500 أكبر شركة أمريكية",
      qqqCap: "Nasdaq — شركات التكنولوجيا",
      diaCap: "Dow Jones — 30 شركة صناعية",
    },
    sentiment: {
      bullish: "إيجابي",
      bearish: "سلبي",
      neutral: "محايد",
    },
    ui: {
      loading: "جارٍ التحميل...",
      error: "حدث خطأ",
      retry: "إعادة المحاولة",
      readMore: "اقرأ المزيد",
      noNews: "لا توجد أخبار متاحة حالياً",
    },
    chat: {
      tooltip: "تحدّث مع المساعد المالي",
      aiLabel: "EgyFinance AI",
      modelBadge: "Gemini",
      greeting: "مرحباً! أنا مساعدك المالي",
      greetingSub: "اسألني عن أسعار الذهب والعملات والأسواق",
      placeholder: "اكتب سؤالك...",
      dailyReport: "تقرير اليوم",
      goldPrice: "سعر الذهب",
      dollarRate: "سعر الدولار",
      todayNews: "أخبار اليوم",
      errorMsg: "عذراً، حدث خطأ في الاتصال. يرجى المحاولة مجدداً.",
      reportRequest: "أريد تقرير السوق ليوم اليوم",
    },
    footer: {
      powered: "مدعوم بـ Gemini AI",
    },
  },
  en: {
    nav: {
      home: "Home",
      gold: "Gold",
      currency: "Currency",
      markets: "Markets",
      news: "News",
      assistant: "Assistant",
    },
    hero: {
      badge: "Live Egyptian Financial Market Tracker",
      titleLine1: "Track Egyptian Markets",
      titleLine2: "in Real Time",
      subtitle:
        "Gold, currencies, and global markets — all data in one place",
      gold21k: "21K Gold",
      usdRate: "USD Rate",
      marketMood: "Market Mood",
      egpPerGram: "EGP/gram",
      egyptianPound: "Egyptian Pound",
      aiAnalysis: "AI Analysis",
    },
    sections: {
      goldTitle: "Gold & Precious Metals",
      goldSub: "Periodically updated from the Egyptian market",
      currencyTitle: "Exchange Rates",
      currencySub: "Currencies vs Egyptian Pound",
      marketsTitle: "Global Markets",
      marketsSub: "Major financial market indices",
      newsTitle: "Latest Financial News",
      newsSub: "Latest economy & finance news",
    },
    gold: {
      k24: "24 Karat",
      k22: "22 Karat",
      k21: "21 Karat",
      k18: "18 Karat",
      k14: "14 Karat",
      silver: "Silver",
      perOunce: "per ounce",
      egpPerGram: "EGP/g",
      chartTitle: "21K Gold — 30 Day Trend",
      intlPrice: "Intl. Price (USD)",
      goldUsdRatio: "Gold/USD Ratio",
      lastUpdated: "Last Updated",
    },
    currency: {
      converter: "Currency Converter",
      usdLabel: "USD → EGP",
      egyptianPound: "Egyptian Pound",
      oneEquals: "1 {from} = {rate} {to}",
    },
    currencies: {
      EUR: "Euro",
      GBP: "British Pound",
      SAR: "Saudi Riyal",
      AED: "UAE Dirham",
      KWD: "Kuwaiti Dinar",
      TRY: "Turkish Lira",
      CNY: "Chinese Yuan",
      JPY: "Japanese Yen",
    },
    markets: {
      closed: "Market Closed — Opens Monday",
      open: "Market is Open Now",
      hoursTitle: "NYSE Hours in Cairo Time (EET)",
      spyCap: "S&P 500 — 500 largest US companies",
      qqqCap: "Nasdaq — tech companies",
      diaCap: "Dow Jones — 30 industrial companies",
    },
    sentiment: {
      bullish: "Bullish",
      bearish: "Bearish",
      neutral: "Neutral",
    },
    ui: {
      loading: "Loading...",
      error: "An error occurred",
      retry: "Try Again",
      readMore: "Read More",
      noNews: "No news available at the moment",
    },
    chat: {
      tooltip: "Chat with AI Assistant",
      aiLabel: "EgyFinance AI",
      modelBadge: "Gemini",
      greeting: "Hello! I'm your financial assistant",
      greetingSub: "Ask me about gold, currencies & markets",
      placeholder: "Type your question...",
      dailyReport: "Daily Report",
      goldPrice: "Gold Price",
      dollarRate: "Dollar Rate",
      todayNews: "Today's News",
      errorMsg: "Sorry, a connection error occurred. Please try again.",
      reportRequest: "Generate today's market report",
    },
    footer: {
      powered: "Powered by Gemini AI",
    },
  },
} as const;

export function t(lang: Lang, path: string): string {
  const keys = path.split(".");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let result: any = translations[lang];
  for (const key of keys) {
    result = result?.[key];
  }
  return (result as string) ?? path;
}

export function tCurrency(lang: Lang, code: string): string {
  const key = code as keyof typeof translations.ar.currencies;
  return translations[lang].currencies[key] ?? code;
}
