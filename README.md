# EgyFinance

سعر الذهب والفضة والعملات أمام الجنيه المصري، مع البورصات وأخبار السوق ومساعد يجيب من الأسعار المعروضة. بالعربية والإنجليزية.

Gold, silver and currency prices in Egyptian pounds, with market indices, market news and an assistant that answers from the prices on the page. Arabic and English.

## What it does

- Price of a gram in 24, 22, 21, 18 and 14 karat, the gold pound coin, the ounce and silver, with buy and sell.
- A month of gold drawn as an engraved braid, like the lines on a banknote. The braid is wider on days the price moved more. It uses each day's own dollar rate.
- A gold calculator: weight, karat, buying or selling, and the making charge.
- Nine currencies against the pound with a 30-day line, and a converter.
- EGX 30, S&P 500, Nasdaq Composite and Dow Jones, and the New York session in Cairo time (daylight saving included).
- An assistant and a daily report by Google Gemini. The server reads the prices itself; it does not trust numbers sent by the browser.
- Light and dark, installable on a phone, and the last known prices stay visible offline with their date.

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev
```

Every key is optional. Without `GEMINI_API_KEY` the assistant replies with the latest prices only.

`npm test`, `npm run typecheck` and `npm run lint` check the code.

## Data sources

| Route | First source | If it fails | Cached |
|---|---|---|---|
| `/api/gold` | goldpricez.com | Yahoo Finance ounce × dollar rate | 5 min |
| `/api/gold/history` | Yahoo Finance (`GC=F`, `EGP=X`) | | 10 min |
| `/api/currency` | ExchangeRate-API with a key | its open endpoint, no key | 10 min |
| `/api/currency/history` | Yahoo Finance | | 10 min |
| `/api/stocks` | Yahoo Finance | | 10 min |
| `/api/news?lang=ar\|en` | Google News | GNews, NewsData (with keys) | 10 min |
| `/api/ai-chat`, `/api/ai-summary` (POST) | Gemini | latest prices as text | never |
| `/api/health` | which source is answering | | never |

When nothing answers, the server returns its last good answer marked `stale`, or `503`. The page then shows the old prices with their time, or says they are not available. It never shows invented numbers or headlines.

## Where things are

```
app/api/         thin routes
lib/server/      loading from the sources, the assistant, rate limit (server only)
lib/market/      maths and parsing, no I/O, covered by tests/
components/      sections, chart, assistant
store/, hooks/   what the browser keeps, and polling
```

Prices are for information, not investment advice.

MIT License. Built by Hamdi Shehab.
