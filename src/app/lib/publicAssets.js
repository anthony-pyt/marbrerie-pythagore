import { siteMediaUrl } from "./media.js";

/**
 * Réponses de stock rendues au navigateur par le site (BFF, 27/11/2026) : le navigateur ne connaît que le site.
 * - Images servies par la Gateway (photos des produits, images du site), quel que soit l'hôte reçu : recopiées sur
 *   `/api/media/…` (`media.js`).
 * - Liens de pagination de Laravel (hôte interne de stock) : retirés, le site pagine avec `current_page` / `last_page`.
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
  const media = siteMediaUrl(url.pathname);

  return media ? media + url.search : value;
}

export function toPublicAssets(data) {
  if (typeof data === "string") return siteAssetUrl(data);
  if (Array.isArray(data)) return data.map(toPublicAssets);
  if (!data || typeof data !== "object") return data;

  const paginated = "current_page" in data && "last_page" in data;
  return Object.fromEntries(
    Object.entries(data)
      .filter(([key]) => !(paginated && PAGINATION_LINKS.includes(key)))
      .map(([key, value]) => [key, toPublicAssets(value)]),
  );
}
