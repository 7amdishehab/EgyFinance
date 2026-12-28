import { NextResponse } from "next/server";
import { chat, type Turn } from "@/lib/server/assistant";
import { tooMany } from "@/lib/server/rate-limit";

export const maxDuration = 30;

const MAX_LENGTH = 1000;

function readTurns(value: unknown): Turn[] {
  if (!Array.isArray(value)) return [];
  const turns = value
    .filter((t): t is Turn => (t?.role === "user" || t?.role === "assistant") && typeof t?.content === "string")
    .slice(-8)
    .map((t) => ({ role: t.role, content: t.content.slice(0, MAX_LENGTH) }));
  // Gemini wants the conversation to open with the user
  return turns.slice(Math.max(turns.findIndex((t) => t.role === "user"), 0));
}

export async function POST(request: Request) {
  if (tooMany(request)) return NextResponse.json({ error: "too_many" }, { status: 429 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!message || message.length > MAX_LENGTH) return NextResponse.json({ error: "bad_message" }, { status: 400 });

  const answer = await chat(message, readTurns(body?.history), body?.lang === "en" ? "en" : "ar");
  return answer
    ? NextResponse.json({ message: answer })
    : NextResponse.json({ error: "unavailable" }, { status: 503 });
}
