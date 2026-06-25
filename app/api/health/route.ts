import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const results: Record<string, unknown> = {};

  try {
    const host = request.headers.get("host") ?? "localhost:3000";
    const protocol = host.includes("localhost") ? "http" : "https";
    const r = await fetch(`${protocol}://${host}/api/gold`);
    const d = await r.json();
    results.gold = r.ok
      ? { ok: true, price: d.gold?.pricePerOunce, source: d.gold?.source }
      : { ok: false, status: r.status, error: d };
  } catch (e: unknown) {
    results.gold = { ok: false, error: e instanceof Error ? e.message : "Unknown error" };
  }

  try {
    const r = await fetch(
      `https://v6.exchangerate-api.com/v6/${process.env.NEXT_PUBLIC_EXCHANGE_RATE_API_KEY}/latest/USD`,
    );
    const d = await r.json();
    results.currency = r.ok ? { ok: true, egp: d.conversion_rates?.EGP } : { ok: false, error: d };
  } catch (e: unknown) {
    results.currency = { ok: false, error: e instanceof Error ? e.message : "Unknown error" };
  }

  try {
    const r = await fetch(
      `https://gnews.io/api/v4/search?q=gold+egypt&lang=en&max=1&apikey=${process.env.NEXT_PUBLIC_GNEWS_API_KEY}`,
    );
    const d = await r.json();
    results.news =
      r.ok && d.articles?.length > 0 ? { ok: true, count: d.articles.length } : { ok: false, error: d };
  } catch (e: unknown) {
    results.news = { ok: false, error: e instanceof Error ? e.message : "Unknown error" };
  }

  try {
    const { GoogleGenAI } = await import("@google/genai");
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY ?? "" });
    const res = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: [{ role: "user", parts: [{ text: "Reply with: OK" }] }],
    });
    results.gemini = { ok: true, response: res.text?.trim() };
  } catch (e: unknown) {
    results.gemini = { ok: false, error: e instanceof Error ? e.message : "Unknown error" };
  }

  return NextResponse.json(results);
}
