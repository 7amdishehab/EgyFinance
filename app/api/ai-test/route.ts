import { NextResponse } from "next/server";

export async function GET() {
  const key = process.env.GEMINI_API_KEY;
  if (!key)
    return NextResponse.json(
      { ok: false, error: "GEMINI_API_KEY missing" },
      { status: 500 },
    );

  try {
    const { GoogleGenAI } = await import("@google/genai");
    const ai = new GoogleGenAI({ apiKey: key });
    const r = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: [
        {
          role: "user",
          parts: [{ text: "Reply with exactly: EgyFinance AI is working." }],
        },
      ],
    });
    return NextResponse.json({ ok: true, response: r.text?.trim() });
  } catch (e: unknown) {
    const msg =
      e && typeof e === "object" && "message" in e
        ? String((e as Record<string, unknown>)["message"])
        : String(e ?? "Unknown error");
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
