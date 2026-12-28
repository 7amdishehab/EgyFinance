import { respond } from "@/lib/server/http";
import { loadIndices } from "@/lib/server/market";

export const GET = () => respond(loadIndices, 600);
