import { respond } from "@/lib/server/http";
import { loadCurrencies } from "@/lib/server/market";

export const GET = () => respond(loadCurrencies, 600);
