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

  try {
    const { GoogleGenAI } = await import("@google/genai");
    const ai = new GoogleGenAI({ apiKey: key });

    const systemPrompt = `You are EgyFinance AI, an Egyptian financial market assistant.
Current live market data:
- Gold 21K: ${ctx?.gold?.pricePerGram?.k21 ?? "N/A"} EGP/gram
- Gold international: $${ctx?.gold?.priceUSD ?? "N/A"}/oz  
- USD/EGP rate: ${ctx?.currency?.rates?.EGP ?? "N/A"}
- Silver: ${ctx?.silver?.pricePerGram ?? "N/A"} EGP/gram
- S&P 500: ${ctx?.stocks?.[0]?.price ?? "N/A"} (${ctx?.stocks?.[0]?.changePercent ?? 0}%)
- Nasdaq: ${ctx?.stocks?.[1]?.price ?? "N/A"}
- Dow Jones: ${ctx?.stocks?.[2]?.price ?? "N/A"}

Rules:
1. Reply in the SAME language as the user's message (Arabic or English)
2. Use the actual numbers from market data above
3. Be concise, accurate, and helpful
4. Do NOT give specific investment advice
5. If asked about crypto or unrelated topics, politely decline`;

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

    const contents = [
      { role: "user", parts: [{ text: systemPrompt }] },
      {
        role: "model",
        parts: [
          { text: "مرحباً! أنا EgyFinance AI. كيف أساعدك في متابعة الأسواق؟" },
        ],
      },
      ...safeHistory,
      { role: "user", parts: [{ text: message.trim() }] },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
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
