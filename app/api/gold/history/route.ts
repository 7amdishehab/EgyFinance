import { respond } from "@/lib/server/http";
import { loadGoldHistory } from "@/lib/server/market";

export const GET = () => respond(loadGoldHistory, 600);
