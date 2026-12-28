import { PAGE_KEY } from "./router-search.constant";

// ui-registry: router-search v0.4.0
// Filtro, ordem ou tamanho novo na página 9 abriria uma lista vazia.
export function mergeSearch(current: object, patch: object) {
  const next: Record<string, unknown> = { ...current, ...patch };
  if (!(PAGE_KEY in patch)) delete next[PAGE_KEY];
  return next;
}
