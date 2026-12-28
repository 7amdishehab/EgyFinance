import { respond } from "@/lib/server/http";
import { loadCurrencyHistory } from "@/lib/server/market";

export const GET = () => respond(loadCurrencyHistory, 600);
