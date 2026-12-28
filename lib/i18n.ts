import { useLangStore } from "@/store/langStore";
import type { Currency, CurrencyOrEgp, Lang } from "@/types/market";

const ar = {
  nav: { gold: "الذهب", currency: "العملات", markets: "البورصات", news: "الأخبار" },
  openMenu: "فتح القائمة",
  closeMenu: "إغلاق القائمة",
  switchLang: "English",
  toDark: "الوضع الداكن",
  toLight: "الوضع الفاتح",
  skip: "انتقل إلى المحتوى",

  gramOf: (k: number) => `جرام الذهب عيار ${k}`,
  egp: "جنيه",
  today: "اليوم",
  month: "خلال شهر",
  buy: "شراء",
  sell: "بيع",
  updated: (time: string) => `آخر تحديث ${time}`,
  staleNote: (time: string) => `تعذّر التحديث. هذه أسعار ${time}`,
  source: (s: string) => `المصدر: ${s}`,
  worldNote: "السعر محسوب من سعر الأوقية العالمي والدولار الرسمي، وقد يختلف عن سعر الصاغة.",
  chooseKarat: "اختر العيار",
  karat: (k: number) => `عيار ${k}`,

  chartLabel: (k: number, from: string, to: string, low: string, high: string) =>
    `سعر جرام عيار ${k} من ${from} إلى ${to}، أقل سعر ${low} وأعلى سعر ${high} جنيه`,
  chartHint: "كلما اتسعت الضفيرة كان تغيّر السعر في ذلك اليوم أكبر",
  chartMissing: "الرسم غير متاح الآن",

  calcTitle: "احسب ذهبك",
  iBuy: "سأشتري",
  iSell: "سأبيع",
  weight: "الوزن بالجرام",
  making: "مصنعية الجرام بالجنيه",
  youPay: "ستدفع",
  youGet: "ستأخذ",
  goldValue: "قيمة الذهب",
  makingTotal: "المصنعية",
  sellNote: "المحل لا يرد المصنعية عند البيع.",

  goldTitle: "أسعار الذهب والفضة",
  goldSub: "بالجنيه المصري، للجرام",
  colKarat: "العيار",
  colPurity: "نسبة الذهب",
  colPrice: "السعر",
  poundCoin: "جنيه الذهب",
  poundCoinNote: "8 جرام عيار 21",
  ounce: "أوقية الذهب",
  ounceNote: "31.1 جرام عيار 24",
  silver: "جرام الفضة",
  silverNote: "فضة خالصة",

  currencyTitle: "العملات أمام الجنيه",
  currencySub: "السعر الرسمي، بدون عمولة البنك",
  colCurrency: "العملة",
  colRate: "بالجنيه",
  colMonth: "آخر 30 يومًا",
  colChange: "التغيّر",
  convertTitle: "حوّل مبلغًا",
  amount: "المبلغ",
  from: "من",
  to: "إلى",
  swap: "بدّل العملتين",
  equals: "يساوي",

  marketsTitle: "البورصات",
  marketsSub: "المؤشرات وحركتها في 30 يومًا",
  usOpen: "بورصة نيويورك مفتوحة الآن",
  usClosed: "بورصة نيويورك مغلقة الآن",
  usHours: (a: string, b: string) => `من ${a} إلى ${b} بتوقيت القاهرة، الاثنين إلى الجمعة ما عدا الإجازات`,

  newsTitle: "أخبار السوق",
  newsSub: "من آخر سبعة أيام",

  unavailable: (what: string) => `${what} غير متاحة الآن`,
  what: { gold: "أسعار الذهب", currency: "أسعار العملات", markets: "المؤشرات", news: "الأخبار" },
  retry: "حاول مرة أخرى",
  loading: "جارٍ التحميل",

  assistant: "اسأل المساعد",
  assistantTitle: "مساعد EgyFinance",
  assistantIntro: "اسألني عن الذهب والعملات والبورصة. أجيب من الأسعار المعروضة هنا، ولا أقدم نصائح شراء أو بيع.",
  ask: "اكتب سؤالك",
  send: "إرسال",
  clear: "مسح المحادثة",
  close: "إغلاق",
  thinking: "يكتب الرد",
  chatError: "لم يصل الرد. تأكد من الاتصال وأرسل السؤال مرة أخرى.",
  chatBusy: "أسئلة كثيرة في وقت قصير. انتظر دقيقة ثم أرسل مرة أخرى.",
  report: "تقرير اليوم",
  suggestions: ["بكم الذهب بكل العيارات؟", "بكم الدولار اليوم؟", "كيف تحرك الذهب هذا الشهر؟"],

  installTitle: "أضف EgyFinance إلى هاتفك",
  installText: "تفتح الأسعار من الشاشة الرئيسية مباشرة.",
  installIos: "اضغط زر المشاركة في سفاري، ثم «إضافة إلى الشاشة الرئيسية».",
  install: "إضافة",
  notNow: "ليس الآن",

  footerNote:
    "الأسعار للمعرفة وليست نصيحة استثمار. راجع البنك أو محل الذهب قبل أي عملية.",
  builtBy: "تصميم وتطوير حمدي شهاب",
  sources: "مصادر البيانات",
};

export type Copy = typeof ar;

const en: Copy = {
  nav: { gold: "Gold", currency: "Currencies", markets: "Markets", news: "News" },
  openMenu: "Open menu",
  closeMenu: "Close menu",
  switchLang: "العربية",
  toDark: "Dark mode",
  toLight: "Light mode",
  skip: "Skip to content",

  gramOf: (k) => `A gram of ${k}K gold`,
  egp: "EGP",
  today: "today",
  month: "this month",
  buy: "Buy",
  sell: "Sell",
  updated: (time) => `Updated ${time}`,
  staleNote: (time) => `The refresh failed. These are the prices of ${time}`,
  source: (s) => `Source: ${s}`,
  worldNote: "Worked out from the world ounce price and the official dollar. A shop's price can differ.",
  chooseKarat: "Choose the karat",
  karat: (k) => `${k}K`,

  chartLabel: (k, from, to, low, high) =>
    `Price of a ${k}K gram from ${from} to ${to}, lowest ${low} and highest ${high} EGP`,
  chartHint: "The wider the braid, the more the price moved that day",
  chartMissing: "The chart is not available right now",

  calcTitle: "Work out your gold",
  iBuy: "I'm buying",
  iSell: "I'm selling",
  weight: "Weight in grams",
  making: "Making charge, EGP/g",
  youPay: "You pay",
  youGet: "You get",
  goldValue: "Gold",
  makingTotal: "Making charge",
  sellNote: "Shops do not pay the making charge back.",

  goldTitle: "Gold and silver prices",
  goldSub: "In Egyptian pounds, per gram",
  colKarat: "Karat",
  colPurity: "Gold content",
  colPrice: "Price",
  poundCoin: "Gold pound coin",
  poundCoinNote: "8 grams of 21K",
  ounce: "Gold ounce",
  ounceNote: "31.1 grams of 24K",
  silver: "Silver gram",
  silverNote: "Pure silver",

  currencyTitle: "Currencies against the pound",
  currencySub: "Official rate, before bank fees",
  colCurrency: "Currency",
  colRate: "In EGP",
  colMonth: "Last 30 days",
  colChange: "Change",
  convertTitle: "Convert an amount",
  amount: "Amount",
  from: "From",
  to: "To",
  swap: "Swap currencies",
  equals: "equals",

  marketsTitle: "Markets",
  marketsSub: "Indices and how they moved in 30 days",
  usOpen: "New York is open now",
  usClosed: "New York is closed now",
  usHours: (a, b) => `${a} to ${b} Cairo time, Monday to Friday except holidays`,

  newsTitle: "Market news",
  newsSub: "From the last seven days",

  unavailable: (what) => `${what} not available right now`,
  what: { gold: "Gold prices are", currency: "Exchange rates are", markets: "Indices are", news: "News is" },
  retry: "Try again",
  loading: "Loading",

  assistant: "Ask the assistant",
  assistantTitle: "EgyFinance assistant",
  assistantIntro: "Ask about gold, currencies and markets. I answer from the prices on this page and do not advise you to buy or sell.",
  ask: "Type your question",
  send: "Send",
  clear: "Clear the chat",
  close: "Close",
  thinking: "Writing the answer",
  chatError: "No answer came back. Check your connection and send the question again.",
  chatBusy: "Too many questions in a short time. Wait a minute, then send again.",
  report: "Today's report",
  suggestions: ["How much is gold in every karat?", "What is the dollar rate today?", "How did gold move this month?"],

  installTitle: "Add EgyFinance to your phone",
  installText: "Prices open straight from your home screen.",
  installIos: "Tap Share in Safari, then Add to Home Screen.",
  install: "Add",
  notNow: "Not now",

  footerNote: "Prices are for information, not investment advice. Check with your bank or gold shop before you buy or sell.",
  builtBy: "Designed and built by Hamdi Shehab",
  sources: "Data sources",
};

export const copy: Record<Lang, Copy> = { ar, en };

export function useCopy() {
  const lang = useLangStore((s) => s.lang);
  return { lang, c: copy[lang] };
}

const NAMES: Record<CurrencyOrEgp, [string, string]> = {
  EGP: ["جنيه مصري", "Egyptian pound"],
  USD: ["دولار أمريكي", "US dollar"],
  EUR: ["يورو", "Euro"],
  GBP: ["جنيه إسترليني", "British pound"],
  SAR: ["ريال سعودي", "Saudi riyal"],
  AED: ["درهم إماراتي", "UAE dirham"],
  KWD: ["دينار كويتي", "Kuwaiti dinar"],
  TRY: ["ليرة تركية", "Turkish lira"],
  CNY: ["يوان صيني", "Chinese yuan"],
  JPY: ["ين ياباني", "Japanese yen"],
};
export const currencyName = (code: Currency | "EGP", lang: Lang) => NAMES[code][lang === "ar" ? 0 : 1];
