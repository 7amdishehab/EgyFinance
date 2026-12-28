import { NextResponse } from "next/server";
import { dailyReport } from "@/lib/server/assistant";
import { tooMany } from "@/lib/server/rate-limit";

export const maxDuration = 30;

export async function POST(request: Request) {
  if (tooMany(request)) return NextResponse.json({ error: "too_many" }, { status: 429 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const report = await dailyReport(body?.lang === "en" ? "en" : "ar");
  return report ? NextResponse.json(report) : NextResponse.json({ error: "unavailable" }, { status: 503 });
}
