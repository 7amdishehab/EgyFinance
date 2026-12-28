import assert from "node:assert/strict";
import { test } from "node:test";
import { changePercent, clock, combineDaily, convert, dayChange, goldValue, karatQuotes, usSession } from "../lib/market/math.ts";
import { decodeText, latestNews, parseMetalPage, parseNewsFeed, parseYahooDaily, parseYahooQuote } from "../lib/market/parse.ts";
import { braid } from "../lib/market/braid.ts";

const k24 = { price: 2400, buy: 2424, sell: 2376 };

test("karats follow their gold content", () => {
  const all = karatQuotes(k24);
  assert.equal(all[21].price, 2100);
  assert.equal(all[18].buy, 1818);
  assert.equal(all[14].price, 1400);
  assert.equal(karatQuotes({ price: 2400, buy: null, sell: null })[21].buy, null);
});

test("the making charge counts only when buying", () => {
  const buy = goldValue({ grams: 10, quote: k24, mode: "buy", making: 100 });
  assert.deepEqual([buy.metal, buy.making, buy.total], [24240, 1000, 25240]);
  assert.equal(goldValue({ grams: 10, quote: k24, mode: "sell", making: 100 }).total, 23760);
  assert.equal(goldValue({ grams: NaN, quote: k24, mode: "buy", making: 100 }).total, 0);
});

test("currency conversion crosses through the pound", () => {
  const rates = { USD: 50, SAR: 12.5 };
  assert.equal(convert(100, "USD", "EGP", rates), 5000);
  assert.equal(convert(1, "USD", "SAR", rates), 4);
  assert.equal(convert(1, "USD", "KWD", rates), null);
});

test("changes and joined series", () => {
  assert.equal(changePercent(100, 103), 3);
  assert.equal(changePercent(0, 5), 0);
  const a = [{ date: "2026-01-01", price: 10 }, { date: "2026-01-02", price: 11 }, { date: "2026-01-05", price: 12 }];
  const b = [{ date: "2026-01-01", price: 2 }, { date: "2026-01-05", price: 3 }];
  const joined = combineDaily(a, b, (x, y) => x * y);
  assert.deepEqual(joined.map((p) => p.price), [20, 22, 36]);
  assert.equal(dayChange(joined), 63.64);
});

test("the New York session in Cairo time, winter and summer", () => {
  const winter = usSession(new Date("2026-01-14T15:00:00Z"));
  assert.deepEqual([clock(winter.openAt), clock(winter.closeAt), winter.isOpen], ["16:30", "23:00", true]);
  const summer = usSession(new Date("2026-07-15T21:00:00Z"));
  assert.deepEqual([clock(summer.openAt), clock(summer.closeAt), summer.isOpen], ["16:30", "23:00", false]);
  // March: New York has moved its clock and Cairo has not
  assert.equal(clock(usSession(new Date("2026-03-18T15:00:00Z")).openAt), "15:30");
  assert.equal(usSession(new Date("2026-01-17T16:00:00Z")).isOpen, false);
});

test("goldpricez page", () => {
  const html = `<span id="priceGram" class="x">7,800.00</span><b id='bidGram'>7,771.43</b><i id="askGram">7,828.57</i>`;
  assert.deepEqual(parseMetalPage(html), { price: 7800, sell: 7771.43, buy: 7828.57 });
  assert.equal(parseMetalPage(`<b id="priceGram">12.5</b>`).buy, null);
  assert.throws(() => parseMetalPage("<html>blocked</html>"));
});

test("yahoo chart: one point per day, gaps skipped", () => {
  const day = (d: number) => Date.UTC(2026, 0, d, 14) / 1000;
  const json = { chart: { result: [{ timestamp: [day(1), day(2), day(3), day(3) + 3600], indicators: { quote: [{ close: [10, null, 12, 13] }] } }] } };
  assert.deepEqual(parseYahooDaily(json), [{ date: "2026-01-01", price: 10 }, { date: "2026-01-03", price: 13 }]);
  assert.throws(() => parseYahooDaily({ chart: { result: null } }));
});

test("yahoo quote: used when an index has no daily history", () => {
  const quote = (meta: object) => ({ chart: { result: [{ meta }] } });
  assert.deepEqual(parseYahooQuote(quote({ regularMarketPrice: 50669.4, regularMarketChangePercent: -0.093 })), { price: 50669.4, change1d: -0.09 });
  assert.deepEqual(parseYahooQuote(quote({ regularMarketPrice: 110, chartPreviousClose: 100 })), { price: 110, change1d: 10 });
  assert.throws(() => parseYahooQuote(quote({})));
});

test("news feed: publisher removed, bad links dropped, newest first, no repeats", () => {
  const item = (title: string, link: string, date: string) =>
    `<item><title>${title} - Ahram</title><link>${link}</link><pubDate>${date}</pubDate><source url="https://ahram.org.eg">Ahram</source></item>`;
  const xml = [
    item("Gold &amp; dollar today", "https://a.eg/1", "Mon, 05 Jan 2026 10:00:00 GMT"),
    item("Bad link story", "javascript:alert(1)", "Mon, 05 Jan 2026 10:00:00 GMT"),
    item("Newer headline", "https://a.eg/2", "Tue, 06 Jan 2026 10:00:00 GMT"),
    item("Newer headline", "https://a.eg/3", "Tue, 06 Jan 2026 09:00:00 GMT"),
  ].join("");
  const items = latestNews(parseNewsFeed(xml), 10);
  assert.deepEqual(items.map((i) => i.title), ["Newer headline", "Gold & dollar today"]);
  assert.equal(items[0].source, "Ahram");
  assert.equal(decodeText("<![CDATA[<b>a</b> &#1584;&#x647;&#1576;]]>"), "a ذهب");
});

test("the braid stays inside its box and passes through every price", () => {
  const data = [5, 9, 7, 7, 12, 3].map((price, i) => ({ date: `2026-01-0${i + 1}`, price }));
  const { strands, points } = braid(data, 600, 240);
  assert.equal(points.length, data.length);
  for (const d of strands) {
    const ys = [...d.matchAll(/[ML]([\d.-]+) ([\d.-]+)/g)].map((m) => Number(m[2]));
    assert.ok(Math.min(...ys) >= 0 && Math.max(...ys) <= 240);
  }
});
