import "server-only";
import { NextResponse } from "next/server";
import type { Freshness } from "@/types/market";

const HEADERS = { "User-Agent": "Mozilla/5.0 (compatible; EgyFinance/1.0)", "Accept-Language": "ar,en;q=0.9" };

export async function getUpstream(url: string, revalidate: number): Promise<Response> {
  const res = await fetch(url, {
    headers: HEADERS,
    signal: AbortSignal.timeout(8000),
    next: { revalidate },
  });
  // Never the full URL: some providers take the key in it
  if (!res.ok) throw new Error(`${new URL(url).hostname} answered ${res.status}`);
  return res;
}

export const getJson = async (url: string, revalidate: number): Promise<unknown> =>
  (await getUpstream(url, revalidate)).json();

export const getText = async (url: string, revalidate: number) => (await getUpstream(url, revalidate)).text();

/** First source that answers wins. */
export async function firstOf<T>(name: string, sources: Array<() => Promise<T>>): Promise<T> {
  for (const source of sources) {
    try {
      return await source();
    } catch (error) {
      console.warn(`[${name}]`, error instanceof Error ? error.message : error);
    }
  }
  throw new Error(`${name}: no source answered`);
}

const lastGood = new Map<string, Freshness>();

/**
 * Load, and remember the answer. If a later refresh fails, the older copy comes back marked
 * `stale` with its real time, so the page can say how old it is.
 */
export async function withLastGood<T extends Freshness>(key: string, load: () => Promise<Omit<T, "asOf" | "stale">>): Promise<T> {
  try {
    const data = { ...(await load()), asOf: new Date().toISOString(), stale: false } as T;
    lastGood.set(key, data);
    return data;
  } catch (error) {
    const kept = lastGood.get(key) as T | undefined;
    if (kept) return { ...kept, stale: true };
    throw error;
  }
}

/** Shared answer for the GET routes. Only good, fresh answers may be cached by the CDN. */
export async function respond<T extends Freshness>(load: () => Promise<T>, maxAge: number) {
  try {
    const data = await load();
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": data.stale ? "no-store" : `public, s-maxage=${maxAge}, stale-while-revalidate=${maxAge}`,
      },
    });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
