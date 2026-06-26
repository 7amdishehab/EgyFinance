# FinanceTrack EG — مؤشرات السوق المصري

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**A real-time Egyptian financial market dashboard · لوحة بيانات السوق المالي المصري في الوقت الفعلي**

[Live Demo](#) · [Report Bug](https://github.com/yourusername/financetrack-eg/issues) · [Request Feature](https://github.com/yourusername/financetrack-eg/issues)

</div>

---

## 🌟 Features · المميزات

| Feature                         | Description                                           |
| ------------------------------- | ----------------------------------------------------- |
| 📊 **Live Market Data**         | Real-time gold, silver, and currency rates            |
| 💛 **Gold & Silver (EGP/gram)** | XAU & XAG prices converted to Egyptian Pound per gram |
| 💱 **Currency Rates**           | USD, EUR, GBP, SAR, AED, KWD vs Egyptian Pound        |
| 📈 **US Equities**              | SPY, QQQ, DIA (S&P 500, Nasdaq, Dow Jones)            |
| 🤖 **AI Analysis**              | Gemini-powered Arabic/English market summaries        |
| ⚡ **Live Ticker**              | Scrolling real-time price ticker                      |
| 🎨 **Dark Terminal UI**         | Egyptian gold accent, teal/red status colours         |
| 📱 **Responsive**               | Mobile, tablet, and desktop layouts                   |

---

## 🚀 Getting Started · البدء السريع

### Prerequisites

- Node.js 18+
- npm or yarn
- API keys (see below)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/financetrack-eg.git
cd financetrack-eg

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Add your API keys to .env.local (see below)

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the dashboard.

---

## 🔑 API Keys Required · مفاتيح API المطلوبة

Create a `.env.local` file in the project root with the following keys:

```env
# ── Gold & Silver Prices ──────────────────────────────────────
# Get your free key at: https://goldapi.io
NEXT_PUBLIC_GOLD_API_KEY=your_goldapi_key_here

# ── Currency Exchange Rates ───────────────────────────────────
# Get your free key at: https://www.exchangerate-api.com
NEXT_PUBLIC_EXCHANGE_RATE_API_KEY=your_exchangerate_key_here

# ── AI Market Analysis ────────────────────────────────────────
# Get your key at: https://aistudio.google.com/app/apikey
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here

# ── US Stock Prices ───────────────────────────────────────────
# Get your free key at: https://www.alphavantage.co/support/#api-key
# Note: free tier = 5 req/min (some stocks may not load on free plan)
NEXT_PUBLIC_ALPHA_VANTAGE_KEY=your_alphavantage_key_here
```

> **Note**: All keys marked `NEXT_PUBLIC_` are exposed to the client.
> For production, prefer server-only environment variables (without the prefix).

---

## 🏗️ Project Structure · هيكل المشروع

```
financetrack-eg/
├── app/
│   ├── api/
│   │   ├── gold/route.ts          # XAU & XAG prices (GoldAPI)
│   │   ├── currency/route.ts      # Forex rates (ExchangeRate-API)
│   │   ├── stocks/route.ts        # US equities (Alpha Vantage)
│   │   ├── ai-summary/route.ts    # AI analysis (Google Gemini)
│   │   └── news/route.ts          # Market news
│   ├── fonts.ts                   # Space Mono + Plus Jakarta Sans
│   ├── globals.css                # Design system tokens + animations
│   ├── layout.tsx                 # Root layout + sticky nav
│   └── page.tsx                   # Main dashboard page
├── components/
│   ├── cards/
│   │   ├── GoldCard.tsx           # Precious metals with 30-day chart
│   │   ├── CurrencyCard.tsx       # Exchange rates with hero USD row
│   │   ├── StockCard.tsx          # SPY/QQQ/DIA with hover bar
│   │   └── AISummaryCard.tsx      # Typewriter AI analysis card
│   ├── charts/
│   │   ├── PriceChart.tsx         # 30-day AreaChart (Recharts)
│   │   └── MiniSparkline.tsx      # 80×40px row sparkline
│   ├── layout/
│   │   ├── Header.tsx             # Sticky header + LIVE indicator
│   │   └── LiveTicker.tsx         # Infinite scrolling price ticker
│   └── ui/
│       ├── AnimatedNumber.tsx     # Spring-animated price display
│       ├── ErrorCard.tsx          # API failure state with retry
│       ├── MarketBadge.tsx        # Bullish/Bearish/Neutral badge
│       ├── PulseIndicator.tsx     # Pulsing LIVE dot
│       └── SkeletonCard.tsx       # 6-variant shimmer skeleton
├── hooks/
│   ├── useAISummary.ts            # AI query hook
│   └── useMarketData.ts           # All market data hooks
├── lib/
│   ├── api.ts                     # Typed fetch functions
│   ├── gemini.ts                  # Gemini AI client
│   └── mockData.ts                # Seeded 30-day price history
├── store/
│   └── marketStore.ts             # Zustand global market state
└── types/
    └── market.ts                  # TypeScript interfaces
```

---

## 🛠️ Tech Stack · التقنيات المستخدمة

| Category      | Technology                                                              |
| ------------- | ----------------------------------------------------------------------- |
| Framework     | [Next.js 16](https://nextjs.org/) (App Router)                          |
| Language      | [TypeScript 5](https://www.typescriptlang.org/)                         |
| Styling       | [Tailwind CSS v4](https://tailwindcss.com/)                             |
| Animations    | [Framer Motion](https://www.framer.com/motion/)                         |
| Charts        | [Recharts](https://recharts.org/)                                       |
| State         | [Zustand](https://zustand-demo.pmnd.rs/)                                |
| Data Fetching | [TanStack Query v5](https://tanstack.com/query)                         |
| AI            | [Google Gemini 1.5 Flash](https://deepmind.google/technologies/gemini/) |
| Fonts         | Space Mono + Plus Jakarta Sans (Google Fonts via `next/font`)           |

---

## 📡 Data Sources · مصادر البيانات

| Data             | Provider                                             | Free Tier       |
| ---------------- | ---------------------------------------------------- | --------------- |
| Gold & Silver    | [GoldAPI.io](https://goldapi.io)                     | ✅ 100 req/mo   |
| Forex / Currency | [ExchangeRate-API](https://www.exchangerate-api.com) | ✅ 1,500 req/mo |
| US Stocks        | [Alpha Vantage](https://www.alphavantage.co)         | ⚠️ 5 req/min    |
| AI Analysis      | [Google Gemini](https://aistudio.google.com)         | ✅ Free tier    |

---

## 🚢 Deployment · النشر

### Vercel (Recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/financetrack-eg)

1. Click the button above, or run:
   ```bash
   npm i -g vercel && vercel
   ```
2. Add the four environment variables in the Vercel dashboard under **Settings → Environment Variables**
3. Deploy!

### Manual Build

```bash
npm run build   # production bundle
npm start       # serve on port 3000
```

---

## 🎨 Design System · نظام التصميم

| Token           | Value             | Usage                      |
| --------------- | ----------------- | -------------------------- |
| `--bg-base`     | `#0a0a0f`         | Page background            |
| `--bg-card`     | `#0f0f1a`         | Card background            |
| `--bg-elevated` | `#14142a`         | Hover / popover            |
| `--gold`        | `#f0b429`         | Egyptian gold accent       |
| `--up`          | `#00d4aa`         | Positive price change      |
| `--down`        | `#ff4757`         | Negative price change      |
| Font (UI)       | Plus Jakarta Sans | Headers, labels, body text |
| Font (Data)     | Space Mono        | Prices, numbers, ticker    |

---

## 🤝 Contributing · المساهمة

Contributions are welcome!

```bash
git checkout -b feature/your-feature
git commit -m "feat: add your feature"
git push origin feature/your-feature
# Open a Pull Request
```

---

## 📄 License · الرخصة

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">

Made with ❤️ for the Egyptian market · صُنع بـ ❤️ للسوق المصري

</div>
# EgyFinance
