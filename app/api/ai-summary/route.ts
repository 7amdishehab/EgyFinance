import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  const key = process.env.GEMINI_API_KEY;
  if (!key)
    return NextResponse.json(
      { error: "GEMINI_API_KEY missing" },
      { status: 500 },
    );

  const body = await req.json().catch(() => ({}));
  const parsedBody =
    typeof body === "object" && body !== null
      ? (body as Record<string, unknown>)
      : {};
  type MarketData = {
    gold?: { pricePerGram?: Record<string, number>; priceUSD?: number };
    silver?: { pricePerGram?: number };
    currency?: { rates?: Record<string, number> };
    stocks?: Array<{ price?: number; changePercent?: number }>;
    news?: Array<{ title?: string }>;
  };
  const gold = parsedBody["gold"] as MarketData["gold"];
  const silver = parsedBody["silver"] as MarketData["silver"];
  const currency = parsedBody["currency"] as MarketData["currency"];
  const stocks = parsedBody["stocks"] as MarketData["stocks"];
  const news = parsedBody["news"] as MarketData["news"];

  try {
    const { GoogleGenAI } = await import("@google/genai");
    const ai = new GoogleGenAI({ apiKey: key });

    const prompt = `أنت محلل مالي مصري محترف. بناءً على البيانات التالية، أنشئ تقريراً مالياً يومياً.
أجب بـ JSON صالح فقط، بدون أي نص قبله أو بعده، بدون backticks.

البيانات:
- ذهب 21 عيار: ${gold?.pricePerGram?.k21 ?? "N/A"} جنيه/جرام
- ذهب دولياً: $${gold?.priceUSD ?? "N/A"}/أوقية
- دولار/جنيه: ${currency?.rates?.EGP ?? "N/A"}
- فضة: ${silver?.pricePerGram ?? "N/A"} جنيه/جرام
- S&P 500: ${stocks?.[0]?.price ?? "N/A"} (${stocks?.[0]?.changePercent ?? 0}%)
- أخبار: ${(news ?? [])
      .slice(0, 3)
      .map((n: unknown) =>
        typeof n === "object" && n !== null && "title" in n
          ? String((n as Record<string, unknown>)["title"])
          : "",
      )
      .filter(Boolean)
      .join(" | ")}

الشكل المطلوب بالضبط:
{"sentiment":"bullish","sentimentAr":"إيجابي","headline":"EgyFinance Daily Report","headlineAr":"تقرير EgyFinance اليومي","summaryAr":"ملخص من جملتين عن حالة السوق المصري اليوم.","summaryEn":"Two sentence summary of the Egyptian market today.","keyPointsAr":["نقطة أولى","نقطة ثانية","نقطة ثالثة"],"keyPointsEn":["First point","Second point","Third point"],"goldAnalysisAr":"تحليل سعر الذهب والمعادن.","currencyAnalysisAr":"تحليل أسعار العملات الأجنبية.","recommendationAr":"توصية عامة للمتابعين."}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    let text = (response.text ?? "").trim();
    text = text
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();
    const parsed = JSON.parse(text);
    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const msg =
      err && typeof err === "object" && "message" in err
        ? String((err as Record<string, unknown>)["message"])
        : String(err ?? "Unknown error");
    console.error("[ai-summary] ERROR:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
