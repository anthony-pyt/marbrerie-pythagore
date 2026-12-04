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

// Blog (30/11/2026) : image construite par api-marbrerie-pythagore avec l'adresse de la Gateway, pagination interne.
test("contenu du site : image du blog sur le relais du site, liens internes retirés", () => {
  const data = toPublicAssets({
    current_page: 1, last_page: 1, path: "http://web-api:8000/api/blog/get_articles",
    first_page_url: "http://web-api:8000/api/blog/get_articles?page=1", links: [{ url: "http://web-api:8000/api/blog/get_articles?page=1" }],
    data: [{ image_url: "posts/67ee.jpg", coverImage: "https://gateway.pythagore.app/api/web-api/images/posts/67ee.jpg" }],
  });

  assert.deepEqual(data, { current_page: 1, last_page: 1, data: [{ image_url: "posts/67ee.jpg", coverImage: "/api/web-api/images/posts/67ee.jpg" }] });
});

// Pagination par curseur des matières (04/12/2026) : liens internes de stock retirés aussi, curseurs gardés.
test("pagination par curseur : liens internes retirés, curseurs gardés", () => {
  const data = toPublicAssets({
    per_page: 20,
    next_cursor: "eyJsYWJlbCI6IkFSR08iLCJpZCI6MTJ9",
    prev_cursor: null,
    next_page_url: "http://api-stock:8000/api/products_only_matieres?cursor=eyJsYWJlbCI6IkFSR08iLCJpZCI6MTJ9",
    prev_page_url: null,
    path: "http://api-stock:8000/api/products_only_matieres",
    data: [{ id: 1 }],
  });

  assert.deepEqual(Object.keys(data).sort(), ["data", "next_cursor", "per_page", "prev_cursor"]);
});
