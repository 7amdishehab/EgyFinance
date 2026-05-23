import { NextResponse } from "next/server";
export const revalidate = 600;

const CURRENCY_META: Record<string, { nameAr: string; nameEn: string; flag: string }> = {
  EGP: { nameAr: "جنيه مصري",       nameEn: "Egyptian Pound",  flag: "🇪🇬" },
  USD: { nameAr: "دولار أمريكي",     nameEn: "US Dollar",       flag: "🇺🇸" },
  EUR: { nameAr: "يورو",             nameEn: "Euro",            flag: "🇪🇺" },
  GBP: { nameAr: "جنيه إسترليني",   nameEn: "British Pound",   flag: "🇬🇧" },
  SAR: { nameAr: "ريال سعودي",       nameEn: "Saudi Riyal",     flag: "🇸🇦" },
  AED: { nameAr: "درهم إماراتي",    nameEn: "UAE Dirham",      flag: "🇦🇪" },
  KWD: { nameAr: "دينار كويتي",      nameEn: "Kuwaiti Dinar",   flag: "🇰🇼" },
  TRY: { nameAr: "ليرة تركية",      nameEn: "Turkish Lira",    flag: "🇹🇷" },
  CNY: { nameAr: "يوان صيني",       nameEn: "Chinese Yuan",    flag: "🇨🇳" },
  JPY: { nameAr: "ين ياباني",       nameEn: "Japanese Yen",    flag: "🇯🇵" },
};

export async function GET() {
  const key = process.env.NEXT_PUBLIC_EXCHANGE_RATE_API_KEY;
  if (!key) return NextResponse.json({ error: "Missing key" }, { status: 500 });

  try {
    const res = await fetch(
      `https://v6.exchangerate-api.com/v6/${key}/latest/USD`,
      { next: { revalidate: 600 } }
    );
    if (!res.ok) throw new Error(`${res.status}`);
    const data = await res.json();
    const r = data.conversion_rates as Record<string, number>;
    const egp = r.EGP ?? 52.9;

    /* EGP per 1 unit of each currency */
    const egpRates: Record<string, number> = {};
    Object.keys(CURRENCY_META).forEach((c) => {
      egpRates[c] = c === "EGP" ? 1 : c === "USD" ? egp : +(egp / (r[c] ?? 1)).toFixed(4);
    });

    return NextResponse.json({
      rates: r,
      egpRates,
      changes: {}, /* no change data on free tier */
      meta: CURRENCY_META,
      timestamp: data.time_last_update_utc,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
