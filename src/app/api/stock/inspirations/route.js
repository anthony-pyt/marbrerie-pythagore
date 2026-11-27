import { gatewayJson } from "@/lib/gatewayRead";

// Galerie d'inspirations (paramètre `limit`), par la Gateway ; images recopiées sur /api/media.
export async function GET(request) {
  return gatewayJson("stock/inspirations", request);
}
