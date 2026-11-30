import assert from "node:assert/strict";
import { test } from "node:test";

import { mediaGatewayPath, siteMediaUrl } from "../src/app/lib/media.js";

// Images servies par le site (BFF, 27/11/2026) : deux sources seulement, jamais un relais ouvert vers la Gateway.
test("images du site et des produits relayées vers la Gateway", () => {
  assert.equal(mediaGatewayPath(["stock", "images", "categories", "DEKTON", "a (2).webp"]), "stock/s3/images/categories/DEKTON/a%20(2).webp");
  assert.equal(mediaGatewayPath(["site", "garanties", "garantie_15ans.png"]), "website/website-images/images/garanties/garantie_15ans.png");
});

test("tout autre chemin refusé", () => {
  for (const segments of [["auth-access", "users"], ["stock"], ["site", "..", "..", "secret"], ["stock", "a", ""], ["constructor", "x"], []]) {
    assert.equal(mediaGatewayPath(segments), null, segments.join("/"));
  }
});

test("adresse du site pour une image de la Gateway, aller-retour", () => {
  assert.equal(siteMediaUrl("/api/stock/s3/images/a.webp"), "/api/media/stock/images/a.webp");
  assert.equal(siteMediaUrl("/api/website/website-images/images/logos/x.png"), "/api/media/site/logos/x.png");
  assert.equal(siteMediaUrl("/api/stock/products"), null);
});
