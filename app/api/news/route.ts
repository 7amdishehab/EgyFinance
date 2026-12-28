import type { NextRequest } from "next/server";
import { respond } from "@/lib/server/http";
import { loadNews } from "@/lib/server/market";

export const GET = (request: NextRequest) => {
  const lang = request.nextUrl.searchParams.get("lang") === "en" ? "en" : "ar";
  return respond(() => loadNews(lang), 600);
};
