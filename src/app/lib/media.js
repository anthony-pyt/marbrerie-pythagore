/**
 * Images vues par le navigateur, servies par le site (BFF, 27/11/2026) : `/api/media/{source}/{chemin}`, relayé à la
 * Gateway ; le navigateur ne connaît ni stock ni la Gateway.
 * - `stock` : photos des produits (Gateway `stock/s3/…`) ;
 * - `site` : images du site, garanties, logos, image par défaut (Gateway `website/website-images/images/…`).
 */
const SOURCES = {
  stock: "stock/s3/",
  site: "website/website-images/images/",
};

/** Chemin de la Gateway pour `/api/media/{segments}`, ou null (source inconnue, segment vide, `.` ou `..`). */
export function mediaGatewayPath(segments) {
  if (!Array.isArray(segments) || segments.length < 2) return null;
  const [source, ...rest] = segments;
  if (!Object.hasOwn(SOURCES, source)) return null;
  if (rest.some((segment) => !segment || segment === "." || segment === ".." || segment.includes("/"))) return null;

  return SOURCES[source] + rest.map(encodeURIComponent).join("/");
}

/** Adresse du site pour un chemin de la Gateway (`/api/stock/s3/…`, `/api/website/website-images/images/…`), ou null. */
export function siteMediaUrl(gatewayPathname) {
  for (const [source, prefix] of Object.entries(SOURCES)) {
    if (gatewayPathname.startsWith(`/api/${prefix}`)) return `/api/media/${source}/${gatewayPathname.slice(`/api/${prefix}`.length)}`;
  }

  return null;
}
