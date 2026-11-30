import { gatewayJson } from "@/lib/gatewayRead";

// Fiche produit, par la Gateway ; images recopiées sur /api/media.
export async function GET(request, { params }) {
  return gatewayJson(`stock/external-product-by-slug/${encodeURIComponent((await params).slug)}`, request);
}
