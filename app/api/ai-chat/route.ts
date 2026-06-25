import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  const key = process.env.GEMINI_API_KEY;
  if (!key)
    return NextResponse.json(
      { error: "GEMINI_API_KEY missing in .env.local" },
      { status: 500 },
    );

  let body: unknown = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed =
    typeof body === "object" && body !== null
      ? (body as Record<string, unknown>)
      : {};
  const message =
    typeof parsed["message"] === "string" ? String(parsed["message"]) : "";
  // Client can send an explicit lang hint; fallback to detecting from message content
  const clientLang = typeof parsed["lang"] === "string" ? parsed["lang"] : null;
  type MarketContext = {
    gold?: { pricePerGram?: Record<string, number>; priceUSD?: number };
    currency?: { rates?: Record<string, number> };
    silver?: { pricePerGram?: number };
    stocks?: Array<{ price?: number; changePercent?: number }>;
  };
  const ctx =
    (parsed["marketContext"] as MarketContext) ?? ({} as MarketContext);
  const history = Array.isArray(parsed["history"])
    ? (parsed["history"] as unknown[])
    : [];
  if (!message?.trim())
    return NextResponse.json({ error: "Empty message" }, { status: 400 });

  // Detect user language: client hint > Arabic character detection > English
  function detectLang(msg: string, hint: string | null): "ar" | "en" {
    if (hint === "ar" || hint === "en") return hint;
    // Check for Arabic Unicode range characters
    const arabicRegex = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
    return arabicRegex.test(msg) ? "ar" : "en";
  }
  const userLang = detectLang(message.trim(), clientLang);

  try {
    const { GoogleGenAI } = await import("@google/genai");
    const ai = new GoogleGenAI({ apiKey: key });

    const g = ctx?.gold;
    const grams = g?.pricePerGram as Record<string, number> | undefined;
    const cur = ctx?.currency as { rates?: Record<string, number>; egpRates?: Record<string, number> } | undefined;
    const egpRates = cur?.egpRates ?? cur?.rates ?? {};

    const langInstruction = userLang === "ar"
      ? "⚠️ LANGUAGE RULE: The user is writing in ARABIC. You MUST reply ENTIRELY in Arabic. Do NOT use English at all."
      : "⚠️ LANGUAGE RULE: The user is writing in ENGLISH. You MUST reply ENTIRELY in English. Do NOT use Arabic at all.";

    const systemPrompt = `You are EgyFinance AI — a precise Egyptian financial market assistant.

${langInstruction}

═══ LIVE MARKET DATA (use these EXACT numbers) ═══

🥇 GOLD PRICES (EGP per gram):
  • 24K = ${grams?.k24 ?? "N/A"} EGP/g
  • 22K = ${grams?.k22 ?? "N/A"} EGP/g
  • 21K = ${grams?.k21 ?? "N/A"} EGP/g  ← most common in Egypt
  • 18K = ${grams?.k18 ?? "N/A"} EGP/g
  • 14K = ${grams?.k14 ?? "N/A"} EGP/g
  • International (per oz): $${(g as Record<string, unknown>)?.pricePerOunce ?? (g as Record<string, unknown>)?.priceUSD ?? "N/A"}

🥈 SILVER:
  • ${(ctx?.silver as Record<string, unknown>)?.pricePerGram ?? "N/A"} EGP/g

💱 CURRENCIES vs EGP:
  • USD = ${egpRates?.USD ?? "N/A"} EGP
  • EUR = ${egpRates?.EUR ?? "N/A"} EGP
  • GBP = ${egpRates?.GBP ?? "N/A"} EGP
  • SAR = ${egpRates?.SAR ?? "N/A"} EGP
  • AED = ${egpRates?.AED ?? "N/A"} EGP
  • KWD = ${egpRates?.KWD ?? "N/A"} EGP

📈 GLOBAL MARKETS:
  • S&P 500 (SPY): ${ctx?.stocks?.[0]?.price ?? "N/A"} (${ctx?.stocks?.[0]?.changePercent ?? 0}%)
  • Nasdaq (QQQ): ${ctx?.stocks?.[1]?.price ?? "N/A"}
  • Dow Jones (DIA): ${ctx?.stocks?.[2]?.price ?? "N/A"}

═══ RESPONSE RULES ═══
1. ${langInstruction}
2. When asked about gold prices → show ALL karats in a formatted list
3. When asked about currencies → show all available rates in a list  
4. Use exact numbers from the data above — never say "I don't have data" if numbers exist
5. Format numbers clearly with commas (e.g. 1,234.56)
6. Be concise but complete — never truncate price lists
7. Do NOT give specific investment advice
8. If crypto or unrelated topics → politely decline in the SAME language as the user`;

    const safeHistory = (history.slice(-8) as unknown[])
      .filter(
        (m): m is { role: string; content: unknown } =>
          typeof m === "object" &&
          m !== null &&
          "role" in m &&
          "content" in (m as Record<string, unknown>),
      )
      .map((m) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: String(m.content) }],
      }));

    // Neutral seed acknowledging both languages — avoids biasing toward Arabic
    const neutralSeed = userLang === "ar"
      ? "مرحباً! أنا EgyFinance AI، مساعدك المالي الذكي. سأرد عليك باللغة العربية."
      : "Hello! I'm EgyFinance AI, your smart financial assistant. I'll reply in English.";

    const contents = [
      { role: "user", parts: [{ text: systemPrompt }] },
      {
        role: "model",
        parts: [{ text: neutralSeed }],
      },
      ...safeHistory,
      { role: "user", parts: [{ text: message.trim() }] },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents,
    });

    return NextResponse.json({
      message: response.text,
      timestamp: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const msg =
      err && typeof err === "object" && "message" in err
        ? String((err as Record<string, unknown>)["message"])
        : String(err ?? "Unknown error");
    console.error("[ai-chat] ERROR:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
