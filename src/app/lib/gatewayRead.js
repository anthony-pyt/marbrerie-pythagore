import { forwardedFor } from "./client-address.js";
import { toPublicAssets } from "./publicAssets.js";
import { gatewayUrl } from "./session/auth-api.js";

const TIMEOUT_MS = 30_000;

/**
 * Lectures publiques de la Gateway par les routes du site (BFF, 27/11/2026), sans cache : une route du site par lecture,
 * jamais de relais générique. Aucun en-tête du navigateur relayé, hors l'adresse du client (`forwardedFor`).
 */
async function read(path, request) {
  const search = request ? new URL(request.url).search : "";
  const headers = new Headers({ Accept: "application/json", ...(request ? forwardedFor(request) : {}) });

  return fetch(gatewayUrl(path) + search, { headers, cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) });
}

/** Réponse JSON de la Gateway, adresses d'images recopiées sur le site (`toPublicAssets`), statut gardé. */
export async function gatewayJson(path, request) {
  try {
    const response = await read(path, request);
    const data = await response.json().catch(() => null);

    return Response.json(toPublicAssets(data), { status: response.status });
  } catch (error) {
    console.error(`[gateway] ${path}:`, error.message);
    return Response.json({ error: "Service momentanément indisponible" }, { status: 503 });
  }
}

/** Fichier (image) de la Gateway relayé en flux, avec son type et son cache. */
export async function gatewayFile(path, request) {
  try {
    const response = await read(path, request);
    const headers = { "Content-Type": response.headers.get("content-type") || "application/octet-stream" };
    const cacheControl = response.headers.get("cache-control");
    if (cacheControl) headers["Cache-Control"] = cacheControl;

    return new Response(response.ok ? response.body : null, { status: response.status, headers });
  } catch (error) {
    console.error(`[gateway] ${path}:`, error.message);
    return new Response(null, { status: 503 });
  }
}
