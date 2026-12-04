import { siteMediaUrl } from "./media.js";

/**
 * Réponses de stock rendues au navigateur par le site (BFF, 27/11/2026) : le navigateur ne connaît que le site.
 * - Images servies par la Gateway (photos des produits, images du site), quel que soit l'hôte reçu : recopiées sur
 *   `/api/media/…` (`media.js`) ;
 * - adresses du contenu du site (blog : `…/api/web-api/images/…`, construites par api-marbrerie-pythagore avec l'adresse
 *   de la Gateway) : recopiées sur le relais du site `/api/web-api/…`, même chemin (30/11/2026).
 * - Liens de pagination de Laravel (hôte interne de stock) : retirés, le site pagine avec `current_page` / `last_page`
 *   ou, pour les matières (04/12/2026), avec `next_cursor`.
 */
const PAGINATION_LINKS = ["first_page_url", "last_page_url", "next_page_url", "prev_page_url", "path", "links"];

function siteAssetUrl(value) {
  if (!value.includes("/api/")) return value;
  let url;
  try {
    url = new URL(value, "http://relatif.invalid");
  } catch {
    return value;
  }
  if (url.pathname.startsWith("/api/web-api/")) return url.pathname + url.search;
  const media = siteMediaUrl(url.pathname);

  return media ? media + url.search : value;
}

export function toPublicAssets(data) {
  if (typeof data === "string") return siteAssetUrl(data);
  if (Array.isArray(data)) return data.map(toPublicAssets);
  if (!data || typeof data !== "object") return data;

  const paginated = ("current_page" in data && "last_page" in data) || ("next_cursor" in data && "per_page" in data);
  return Object.fromEntries(
    Object.entries(data)
      .filter(([key]) => !(paginated && PAGINATION_LINKS.includes(key)))
      .map(([key, value]) => [key, toPublicAssets(value)]),
  );
}
