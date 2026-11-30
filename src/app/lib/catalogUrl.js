import { gatewayUrl } from "./session/auth-api.js";

/**
 * Adresse d'une lecture du catalogue de stock pour le site public : toujours par la Gateway (`/api/stock/*`,
 * NEXT_API_GATEWAY_URL, variable serveur), jamais l'adresse de stock, qui ne doit pas être publique (27/11/2026).
 */
export function catalogUrl(path, query = {}) {
  const url = new URL(gatewayUrl(`stock/${path}`));
  Object.entries(query).forEach(([key, value]) => url.searchParams.append(key, value));

  return url;
}
