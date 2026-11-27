import assert from "node:assert/strict";
import { test } from "node:test";

import { catalogUrl } from "../src/app/lib/catalogUrl.js";

// Le catalogue du site passe par la Gateway (variable serveur), jamais par l'adresse de stock (27/11/2026).
test("lecture du catalogue : adresse de la Gateway, jamais celle de stock", () => {
  process.env.NEXT_API_GATEWAY_URL = "http://gateway:8000/api/";
  process.env.NEXT_PUBLIC_API_STOCK_URL = "https://stock.example/api";

  const url = catalogUrl("products", { category: "12", page: "2" });

  assert.equal(url.toString(), "http://gateway:8000/api/stock/products?category=12&page=2");
});

test("Gateway non configurée : erreur, aucun repli sur stock", () => {
  delete process.env.NEXT_API_GATEWAY_URL;

  assert.throws(() => catalogUrl("products"), /NEXT_API_GATEWAY_URL/);
});
