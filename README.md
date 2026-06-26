# EgyFinance 🇪🇬💰

> **منصة متابعة الأسواق المالية المصرية في الوقت الفعلي**  
> Real-time Egyptian financial market tracker — gold, silver, currencies, stocks & news.

[![Next.js](https://img.shields.io/badge/Next.js-16.2-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38bdf8?logo=tailwindcss)](https://tailwindcss.com)
[![Gemini AI](https://img.shields.io/badge/Gemini-AI-8B5CF6?logo=google)](https://ai.google.dev)

---

## 📋 نظرة عامة | Overview

**EgyFinance** تطبيق ويب متكامل يعرض بيانات الأسواق المالية المصرية بشكل فوري ومحدّث. يدعم اللغتين العربية والإنجليزية ويستخدم الذكاء الاصطناعي (Gemini) لتحليل السوق.

**EgyFinance** is a full-stack web application that tracks Egyptian financial markets in real time. It supports Arabic & English and uses Google Gemini AI for market analysis.

---

## ✨ المميزات | Features

### 🥇 أسعار الذهب والفضة | Gold & Silver Prices
- أسعار جميع عيارات الذهب (21، 22، 24، 18، 14) بالجنيه المصري
- سعر الأوقية الدولي بالدولار (محوَّل بسعر الصرف الحالي)
- **رسم بياني تاريخي حقيقي** لسعر عيار 21 لآخر 30 يوم من Yahoo Finance
- نسبة التغير خلال 30 يوم
- أسعار الفضة (عرض + طلب + منتصف)
- جميع البيانات تُجلب من goldpricez.com (تحديث كل 5 دقائق)

### 💱 أسعار العملات | Currency Exchange Rates
- أسعار صرف 10 عملات رئيسية مقابل الجنيه المصري:
  - دولار أمريكي (USD)، يورو (EUR)، جنيه إسترليني (GBP)
  - ريال سعودي (SAR)، درهم إماراتي (AED)، دينار كويتي (KWD)
  - ليرة تركية (TRY)، يوان صيني (CNY)، ين ياباني (JPY)
- مصدر: ExchangeRate-API (تحديث كل 10 دقائق)

### 📈 الأسواق العالمية | Global Markets
- مؤشرات البورصات الكبرى: S&P 500, NASDAQ, DAX, FTSE, Nikkei, Hang Seng
- أسهم المجموعة الأولى والثانية في البورصة المصرية
- البيانات من Alpha Vantage API

### 📰 الأخبار المالية | Financial News
- **أخبار مالية فقط** — لا أخبار عامة
- **مصدر Google News RSS** مع استعلامات متخصصة (ذهب، دولار، اقتصاد)
- يدعم اللغتين العربية والإنجليزية
- مصادر عربية: اليوم السابع، مصراوي، جريدة المال، المصري اليوم
- مصادر إنجليزية: ZAWYA، Ahram Online، Egypt Independent، Sada Elbalad
- تحديث كل 10 دقائق تلقائياً

### 🤖 الذكاء الاصطناعي | AI Analysis
- **تحليل السوق اليومي** بواسطة Google Gemini (AR + EN)
- **مساعد مالي تفاعلي** (Chat) يفهم السياق ويجيب بلغة المستخدم
- يتلقى بيانات السوق الحالية كسياق للتحليل
- يرفض الأسئلة غير المالية بأدب

### 🌐 ثنائية اللغة | Bilingual (AR / EN)
- واجهة كاملة باللغتين العربية والإنجليزية
- دعم اتجاه النص RTL/LTR
- تبديل فوري بين اللغتين

### 📱 تجربة المستخدم | UX Features
- تصميم Dark Mode بألوان ذهبية
- Glassmorphism + Micro-animations (Framer Motion)
- متجاوب بالكامل (Mobile-first)
- PWA installable (Progressive Web App)
- خط انتظار (Skeleton loaders) أثناء التحميل
- شريط تنبيه المخاطر (Disclaimer Banner)

---

## 🏗️ هيكل المشروع | Project Structure

```
EgyFinance/
├── app/
│   ├── api/
│   │   ├── gold/
│   │   │   ├── route.ts          # أسعار الذهب والفضة (goldpricez.com scraping)
│   │   │   └── history/
│   │   │       └── route.ts      # 🆕 تاريخ الذهب 30 يوم (Yahoo Finance)
│   │   ├── currency/
│   │   │   └── route.ts          # أسعار العملات (ExchangeRate-API)
│   │   ├── stocks/
│   │   │   └── route.ts          # الأسواق والأسهم (Alpha Vantage)
│   │   ├── news/
│   │   │   └── route.ts          # 🆕 أخبار مالية (Google News RSS)
│   │   ├── ai-chat/
│   │   │   └── route.ts          # مساعد AI (Google Gemini)
│   │   ├── ai-summary/
│   │   │   └── route.ts          # ملخص السوق اليومي (Gemini)
│   │   └── health/
│   │       └── route.ts          # Health check endpoint
│   ├── globals.css               # CSS المشترك + Design tokens
│   ├── layout.tsx                # Root layout + SEO metadata
│   └── page.tsx                  # الصفحة الرئيسية
│
├── components/
│   ├── sections/
│   │   ├── HeroSection.tsx       # البطل + sparklines + AI sentiment
│   │   ├── GoldSection.tsx       # 🆕 الذهب + رسم بياني تاريخي حقيقي
│   │   ├── CurrencySection.tsx   # العملات
│   │   ├── MarketsSection.tsx    # الأسواق العالمية
│   │   └── NewsSection.tsx       # 🆕 أخبار مالية
│   ├── layout/
│   │   ├── Navbar.tsx            # شريط التنقل (Desktop + Mobile Bottom Sheet)
│   │   └── Footer.tsx
│   ├── chat/
│   │   ├── ChatButton.tsx        # زر AI chat
│   │   └── ChatPopup.tsx         # نافذة المحادثة
│   ├── ui/                       # مكونات قابلة لإعادة الاستخدام
│   │   ├── PriceChart.tsx        # رسم بياني (Recharts)
│   │   ├── AnimatedNumber.tsx    # أرقام متحركة
│   │   ├── Badge.tsx             # شارة التغير %
│   │   ├── SkeletonCard.tsx      # Loading skeleton
│   │   ├── SectionHeader.tsx
│   │   └── DisclaimerBanner.tsx
│   ├── lottie/                   # ملفات Lottie animations
│   └── pwa/                      # PWA install prompt
│
├── hooks/
│   └── useMarketData.ts          # جلب البيانات + polling intervals
│
├── store/
│   ├── marketStore.ts            # Zustand: حالة السوق
│   ├── langStore.ts              # Zustand: اللغة
│   └── chatStore.ts              # Zustand: المحادثة
│
├── lib/
│   ├── i18n.ts                   # ترجمات AR/EN
│   ├── mockData.ts               # بيانات افتراضية للـ chart
│   ├── aiFallback.ts             # تحليل Gemini fallback
│   ├── animations.ts             # Framer Motion variants
│   ├── format.ts                 # تنسيق الأرقام والتواريخ
│   ├── api.ts                    # API helpers
│   └── gemini.ts                 # Gemini client
│
├── types/
│   └── market.ts                 # TypeScript interfaces
│
├── public/
│   └── assets/
│       └── logo.png
│
├── .env.example                  # نموذج متغيرات البيئة
├── .env.local                    # متغيرات البيئة (غير محفوظة في Git)
├── next.config.ts
├── tailwind.config.ts
└── vercel.json
```

---

## 🔌 API Routes

| Route | Method | Description | Cache |
|-------|--------|-------------|-------|
| `/api/gold` | GET | أسعار الذهب والفضة (جميع العيارات) | 5 min |
| `/api/gold/history` | GET | تاريخ سعر عيار 21 لآخر 30 يوم | 1 hour |
| `/api/currency` | GET | أسعار العملات مقابل الجنيه | 10 min |
| `/api/stocks` | GET | مؤشرات الأسواق والأسهم | 10 min |
| `/api/news?lang=ar\|en` | GET | أخبار مالية متخصصة | 10 min |
| `/api/ai-chat` | POST | محادثة مع Gemini AI | - |
| `/api/ai-summary` | GET | ملخص السوق اليومي | 6 hours |
| `/api/health` | GET | فحص حالة الخدمة | - |

---

## 📡 مصادر البيانات | Data Sources

### 🥇 الذهب والفضة
| المصدر | البيانات | النوع |
|--------|----------|-------|
| [goldpricez.com](https://goldpricez.com) | أسعار عيارات الذهب EGP | Web scraping (مجاني) |
| [Yahoo Finance](https://finance.yahoo.com) | تاريخ سعر الذهب 30 يوم (GC=F) | API مجاني (بدون مفتاح) |

### 💱 العملات
| المصدر | البيانات | النوع |
|--------|----------|-------|
| [ExchangeRate-API](https://www.exchangerate-api.com) | أسعار الصرف الحية | API (مفتاح مجاني) |

### 📈 الأسواق
| المصدر | البيانات | النوع |
|--------|----------|-------|
| [Alpha Vantage](https://www.alphavantage.co) | البورصات الكبرى + أسهم مصرية | API (مفتاح مجاني) |

### 📰 الأخبار
| المصدر | البيانات | النوع |
|--------|----------|-------|
| [Google News RSS](https://news.google.com/rss) | أخبار مالية AR + EN | RSS مجاني |
| [GNews API](https://gnews.io) | نسخة احتياطية (Fallback) | API (اختياري) |
| [NewsData.io](https://newsdata.io) | نسخة احتياطية (Fallback) | API (اختياري) |

### 🤖 الذكاء الاصطناعي
| المصدر | البيانات | النوع |
|--------|----------|-------|
| [Google Gemini](https://ai.google.dev) | تحليل السوق + المساعد التفاعلي | API (مفتاح مطلوب) |

---

## ⚙️ الإعداد والتشغيل | Setup & Installation

### متطلبات | Requirements
- Node.js 18+
- npm / yarn / pnpm

### 1. استنساخ المشروع | Clone
```bash
git clone https://github.com/yourusername/EgyFinance.git
cd EgyFinance
npm install
```

### 2. متغيرات البيئة | Environment Variables
```bash
cp .env.example .env.local
```

عدّل `.env.local` وأضف مفاتيحك:

```env
# ✅ مطلوب: Gemini AI (تحليل السوق + المساعد)
GEMINI_API_KEY=your_gemini_api_key_here

# ✅ مطلوب: أسعار العملات
NEXT_PUBLIC_EXCHANGE_RATE_API_KEY=your_exchangerate_key_here

# 🔶 اختياري: الأسهم (يعمل ببيانات احتياطية بدونه)
NEXT_PUBLIC_ALPHA_VANTAGE_KEY=your_alphavantage_key_here

# 🔶 اختياري: Fallback للأخبار (Google News RSS يعمل بدون مفتاح)
NEXT_PUBLIC_GNEWS_API_KEY=your_gnews_api_key_here
NEXT_PUBLIC_NEWSDATA_API_KEY=your_newsdata_key_here
```

### 3. تشغيل بيئة التطوير | Run Development
```bash
npm run dev
# يعمل على: http://localhost:3000
```

### 4. بناء الإنتاج | Build for Production
```bash
npm run build
npm run start
```

---

## 🔑 الحصول على مفاتيح API | Getting API Keys

| المفتاح | الرابط | الخطة المجانية |
|---------|--------|----------------|
| Gemini AI | [aistudio.google.com](https://aistudio.google.com/app/apikey) | ✅ 15 req/min مجاناً |
| ExchangeRate-API | [exchangerate-api.com](https://www.exchangerate-api.com) | ✅ 1500 req/month مجاناً |
| Alpha Vantage | [alphavantage.co](https://www.alphavantage.co/support/#api-key) | ✅ 25 req/day مجاناً |
| GNews | [gnews.io](https://gnews.io) | ✅ 100 req/day مجاناً |

> **ملاحظة:** أسعار الذهب وتاريخها وأخبار Google News لا تحتاج أي مفتاح.

---

## 🔄 تحديثات مهمة | Recent Changes

### 🆕 إصلاح الرسم البياني للذهب (تم ✅)
**المشكلة:** كان الرسم البياني يعرض خطاً أفقياً ثابتاً (نفس السعر لكل النقاط).

**الحل:** إنشاء API route جديد `/api/gold/history` يجلب بيانات تاريخية حقيقية:
- مصدر: Yahoo Finance (`GC=F` — Gold Futures)
- 23 نقطة يومية لآخر 30 يوم
- التحويل: USD/oz → EGP/gram (عيار 21) بسعر الصرف الحالي
- يعرض نسبة التغير خلال 30 يوم
- Skeleton loading أثناء التحميل

### 🆕 إصلاح الأخبار (تم ✅)
**المشكلة:** الأخبار كانت عامة وغير محدّثة (GNews بتأخير 12 ساعة في الخطة المجانية).

**الحل:** استخدام Google News RSS باستعلامات مالية متخصصة:
- `أسعار الذهب مصر عيار 21` → أخبار عربية مالية
- `gold price egypt economy finance` → أخبار إنجليزية مالية
- مصادر موثوقة: ZAWYA، Ahram Online، اليوم السابع، مصراوي
- تحديث كل 10 دقائق (بدون API key)

### 🗑️ حذف العملات المشفرة (تم ✅)
تم حذف جميع ما يتعلق بالعملات المشفرة (Crypto):
- حذف `app/api/crypto/route.ts`
- لا يوجد أي مكون UI أو بيانات للعملات الرقمية

---

## 🏛️ هيكل البيانات | Data Flow

```
المستخدم → Next.js Page
               ↓
         useMarketData (hook)
               ↓
         Promise.allSettled([
           /api/gold          → goldpricez.com scraping
           /api/gold/history  → Yahoo Finance API
           /api/currency      → ExchangeRate-API
           /api/stocks        → Alpha Vantage
           /api/news          → Google News RSS
         ])
               ↓
         Zustand Store (marketStore)
               ↓
         Components (Re-render)
```

**Polling Intervals:**
- الذهب: كل 5 دقائق
- العملات + الأسهم: كل 10 دقائق
- الأخبار: كل 30 دقيقة (تُحدَّث كل 10 دقائق على السيرفر)

---

## 🎨 التصميم | Design System

| العنصر | القيمة |
|--------|--------|
| الخلفية الرئيسية | `#0B1120` (Navy Dark) |
| اللون الذهبي | `#D4A843` |
| Glassmorphism | `backdrop-blur + rgba borders` |
| الخط العربي | Noto Kufi Arabic |
| الخط الإنجليزي | Outfit (Google Fonts) |
| الحركات | Framer Motion (spring physics) |

---

## 📦 التقنيات المستخدمة | Tech Stack

| التقنية | الإصدار | الاستخدام |
|---------|---------|----------|
| Next.js | 16.2.6 | Framework |
| React | 19.2.4 | UI Library |
| TypeScript | 5 | Type Safety |
| Tailwind CSS | v4 | Styling |
| Framer Motion | 12 | Animations |
| Zustand | 5 | State Management |
| Recharts | 3 | Charts |
| Google Gemini | 2.6 | AI Analysis |
| Lucide React | 1.16 | Icons |
| Lottie | 0.19 | Animations |

---

## 🚀 النشر | Deployment

المشروع مُهيَّأ للنشر على **Vercel** (ملف `vercel.json` موجود):

```bash
vercel deploy
```

أو عبر Vercel Dashboard — اربط المستودع وأضف متغيرات البيئة.

---

## ⚠️ إخلاء المسؤولية | Disclaimer

> البيانات المعروضة لأغراض إعلامية فقط وليست نصيحة مالية. قد تختلف الأسعار عن الأسعار الفعلية في الصاغة والبنوك. قرارات الشراء والبيع مسؤوليتك الشخصية.

---

## 📄 الترخيص | License

MIT License © 2026 EgyFinance
