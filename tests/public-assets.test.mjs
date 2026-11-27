import assert from "node:assert/strict";
import { test } from "node:test";

import { toPublicAssets } from "../src/app/lib/publicAssets.js";

// Le navigateur ne connaît que le site (BFF, 27/11/2026) : images recopiées sur le relais du site, liens internes retirés.
test("images de la Gateway recopiées sur le relais du site, quel que soit l'hôte", () => {
  const data = toPublicAssets({
    current_page: 1,
    last_page: 31,
    next_page_url: "http://api-stock:8000/api/products_only_matieres?page=2",
    path: "http://api-stock:8000/api/products_only_matieres",
    links: [{ url: "http://api-stock:8000/api/products_only_matieres?page=1" }],
    data: [{
      images: [{ webp_url: "https://gateway.example/api/stock/s3/images/categories/DEKTON/products/5376/webp/a%20b.webp" }],
      product: { category: {
        logo_url: "http://localhost:8020/api/website/website-images/images/logos/fournisseurs/dekton.png",
        waranty: { imageSrc: "/api/website/website-images/images/garanties/garantie_15ans.png", url: "https://www.cosentino.com/garantie" },
      } },
    }],
  });

  assert.deepEqual(Object.keys(data).sort(), ["current_page", "data", "last_page"]);
  assert.equal(data.data[0].images[0].webp_url, "/api/media/stock/images/categories/DEKTON/products/5376/webp/a%20b.webp");
  assert.equal(data.data[0].product.category.logo_url, "/api/media/site/logos/fournisseurs/dekton.png");
  assert.equal(data.data[0].product.category.waranty.imageSrc, "/api/media/site/garanties/garantie_15ans.png");
  assert.equal(data.data[0].product.category.waranty.url, "https://www.cosentino.com/garantie", "lien externe gardé");
});

test("hors pagination, un champ nommé path est gardé ; textes et nombres inchangés", () => {
  assert.deepEqual(toPublicAssets([{ path: "a/b", label: "API", n: 2, ok: true, none: null }]), [{ path: "a/b", label: "API", n: 2, ok: true, none: null }]);
});
