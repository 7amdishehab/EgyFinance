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

  let body: any = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { message, marketContext: ctx = {}, history = [] } = body;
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

    const safeHistory = (Array.isArray(history) ? history.slice(-8) : [])
      .filter((m: any) => m?.role && m?.content)
      .map((m: any) => ({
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
  } catch (err: any) {
    console.error("[ai-chat] ERROR:", err?.message ?? err);
    return NextResponse.json(
      { error: err?.message ?? "Gemini error" },
      { status: 500 },
    );
  }
}
