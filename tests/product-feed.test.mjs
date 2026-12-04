import assert from "node:assert/strict";
import { test } from "node:test";

import { createProductFeed } from "../src/app/lib/productFeed.js";

// Doublons de la page Nos produits (audit du 04/12/2026, « ARABESCATO 4D CASHEMERE » deux fois en Sapienstone) : une page de
// la liste complète encore en route quand on coche une catégorie s'ajoutait après la liste filtrée. Seule la dernière
// demande compte, une fiche déjà affichée n'est jamais ajoutée, la suite se lit par `next_cursor`.

/** Stock simulé : chaque appel attend qu'on lui rende sa page. */
function fakeStock() {
  const calls = [];
  const fetchPage = (params, signal) => new Promise((resolve, reject) => {
    calls.push({ params, resolve, signal });
    signal.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" })));
  });
  return { calls, fetchPage };
}

const page = (ids, next = null) => ({ data: ids.map((id) => ({ id })), next_cursor: next });
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

test("une page de l'ancienne liste arrivée après le filtre est ignorée", async () => {
  const stock = fakeStock();
  const states = [];
  const feed = createProductFeed({ fetchPage: stock.fetchPage, onUpdate: (state) => states.push(state) });

  feed.reset({ categories: "" });
  stock.calls[0].resolve(page([1, 2], "c2"));
  await tick();
  feed.loadMore(); // page 2 de la liste complète, encore en route…
  feed.reset({ categories: "456" }); // …quand on coche Sapienstone
  stock.calls[2].resolve(page([605, 615]));
  await tick();
  stock.calls[1].resolve(page([605, 615, 3])); // l'ancienne page arrive après coup
  await tick();

  assert.equal(stock.calls[1].signal.aborted, true, "ancienne demande annulée");
  assert.deepEqual(feed.state.products.map((p) => p.id), [605, 615]);
  assert.equal(feed.state.hasMore, false);
});

test("pages suivantes par curseur, jamais deux fois la même fiche, jamais deux chargements à la fois", async () => {
  const stock = fakeStock();
  const feed = createProductFeed({ fetchPage: stock.fetchPage, onUpdate: () => {} });

  feed.reset({ categories: "456" });
  feed.loadMore(); // premier déclenchement du défilement pendant le chargement initial : ignoré
  assert.equal(stock.calls.length, 1);
  stock.calls[0].resolve(page([1, 2], "c2"));
  await tick();

  feed.loadMore();
  feed.loadMore();
  assert.equal(stock.calls.length, 2);
  assert.deepEqual(stock.calls[1].params, { categories: "456", cursor: "c2" });
  stock.calls[1].resolve(page([2, 3]));
  await tick();

  assert.deepEqual(feed.state.products.map((p) => p.id), [1, 2, 3]);
  assert.equal(feed.state.hasMore, false);
  feed.loadMore();
  assert.equal(stock.calls.length, 2, "plus rien à charger");
});

// Transition (DT-48, 04/12/2026) : le site accepte aussi l'ancienne pagination par page de stock, pour déployer stock et le
// site dans n'importe quel ordre. À retirer une fois les deux déployés.
test("ancienne pagination par page : suite par `page`, fin à `last_page`", async () => {
  const stock = fakeStock();
  const feed = createProductFeed({ fetchPage: stock.fetchPage, onUpdate: () => {} });

  feed.reset({ categories: "" });
  stock.calls[0].resolve({ data: [{ id: 1 }, { id: 2 }], current_page: 1, last_page: 2 });
  await tick();
  assert.equal(feed.state.hasMore, true);

  feed.loadMore();
  assert.deepEqual(stock.calls[1].params, { categories: "", page: 2 });
  stock.calls[1].resolve({ data: [{ id: 3 }], current_page: 2, last_page: 2 });
  await tick();

  assert.deepEqual(feed.state.products.map((p) => p.id), [1, 2, 3]);
  assert.equal(feed.state.hasMore, false);
});
