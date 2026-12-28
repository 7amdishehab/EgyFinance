import { NextResponse } from "next/server";
import { loadCurrencies, loadGoldHistory, loadIndices, loadMetals, loadNews } from "@/lib/server/market";

const CHECKS = {
  metals: loadMetals,
  goldHistory: loadGoldHistory,
  currencies: loadCurrencies,
  indices: loadIndices,
  news: () => loadNews("ar"),
};

/** Which data source is answering. It does not call Gemini, and never prints keys or raw errors. */
export async function GET() {
  const entries = await Promise.all(
    Object.entries(CHECKS).map(async ([name, load]) => {
      try {
        const { source, stale, asOf } = await load();
        return [name, { ok: !stale, source, asOf }] as const;
      } catch {
        return [name, { ok: false }] as const;
      }
    }),
  );
  return NextResponse.json(
    { ...Object.fromEntries(entries), assistant: { configured: Boolean(process.env.GEMINI_API_KEY) } },
    { headers: { "Cache-Control": "no-store" } },
  );
}
