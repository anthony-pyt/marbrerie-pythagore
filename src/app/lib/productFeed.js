/**
 * Liste des matières de la page Nos produits (défilement infini), hors React pour être testée seule (04/12/2026) :
 * - `reset(filtres)` relit la première page ; toute demande précédente est annulée et sa réponse ignorée (une page de
 *   l'ancienne liste arrivée après le filtre s'ajoutait à la liste filtrée : « ARABESCATO 4D CASHEMERE » deux fois) ;
 * - `loadMore()` lit la page suivante par `next_cursor` de stock, un seul chargement à la fois ;
 * - une fiche déjà affichée n'est jamais ajoutée.
 *
 * Transition (DT-48, 04/12/2026) : l'ancienne pagination par page de stock (`current_page` / `last_page`) est aussi lue,
 * pour déployer stock et le site dans n'importe quel ordre. À retirer (`nextParams`) une fois les deux déployés.
 */
export function createProductFeed({ fetchPage, onUpdate }) {
  let state = { products: [], hasMore: true, loading: false };
  let filters = {};
  let next = null;
  let current = null;

  const update = (patch) => {
    state = { ...state, ...patch };
    onUpdate(state);
  };

  async function load(params, isReset) {
    current?.abort();
    const controller = new AbortController();
    current = controller;
    update({ loading: true });

    try {
      const page = await fetchPage(params, controller.signal);
      if (current !== controller) return;

      const known = new Set(isReset ? [] : state.products.map((product) => product.id));
      const added = (page?.data ?? []).filter((product) => !known.has(product.id) && known.add(product.id));
      next = nextParams(page);
      update({ products: isReset ? added : [...state.products, ...added], hasMore: next !== null, loading: false });
    } catch (error) {
      if (current !== controller) return;
      update({ loading: false });
      if (error?.name !== "AbortError" && error?.name !== "CanceledError") console.error(error);
    }
  }

  return {
    get state() {
      return state;
    },
    reset(newFilters) {
      filters = newFilters;
      next = null;
      return load(newFilters, true);
    },
    loadMore() {
      if (state.loading || !state.hasMore || next === null) return undefined;
      return load({ ...filters, ...next }, false);
    },
  };
}

/** Paramètres de la page suivante, ou null : `next_cursor` de stock ; sinon (transition DT-48) `page` suivante. */
function nextParams(page) {
  if (page && "next_cursor" in page) return page.next_cursor ? { cursor: page.next_cursor } : null;
  if (page?.current_page && page.current_page < page.last_page) return { page: page.current_page + 1 };

  return null;
}
