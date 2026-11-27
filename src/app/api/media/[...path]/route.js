import { gatewayFile } from "@/lib/gatewayRead";
import { mediaGatewayPath } from "@/lib/media";

// Images des produits et du site, servies par le site (BFF) : le navigateur ne connaît ni stock ni la Gateway.
export async function GET(request, { params }) {
  const path = mediaGatewayPath((await params).path);

  return path ? gatewayFile(path, request) : new Response(null, { status: 404 });
}
