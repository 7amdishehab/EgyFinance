import { respond } from "@/lib/server/http";
import { loadMetals } from "@/lib/server/market";

export const GET = () => respond(loadMetals, 300);
