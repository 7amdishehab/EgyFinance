import "server-only";

const WINDOW = 60_000;
const MAX = 12;
const hits = new Map<string, number[]>();

/** A small brake on the AI routes, per server instance: enough to stop one visitor burning the quota. */
export function tooMany(request: Request): boolean {
  const who = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(who) ?? []).filter((t) => now - t < WINDOW);
  recent.push(now);
  hits.set(who, recent);
  return recent.length > MAX;
}
