import type { Mutation, QueryClient, QueryKey } from "@tanstack/react-query";

import type { IResourceUpdateInput } from "./crud-resource.interface";

// ui-registry: crud-resource v0.3.0
const readEditId = (variables: unknown) => {
  if (typeof variables !== "object" || variables === null) return undefined;
  if (!("id" in variables)) return undefined;
  return String(variables.id);
};

// O cache guarda as mutations na ordem em que saíram. Edição que falhou não conta.
export function isLatestEdit(
  edits: Mutation[],
  input: IResourceUpdateInput<unknown>,
) {
  const sameRecord = edits.filter(
    ({ state }) =>
      state.status !== "error" &&
      readEditId(state.variables) === String(input.id),
  );
  const latest = sameRecord[sameRecord.length - 1];
  return !latest || latest.state.variables === input;
}

// Com o registro apagado ainda na tela, tirar do cache faria a tela buscar de novo e receber 404.
export function removeWhenUnused(client: QueryClient, queryKey: QueryKey) {
  const cache = client.getQueryCache();
  const query = cache.find({ queryKey });
  if (!query) return;
  if (query.getObserversCount() === 0) {
    cache.remove(query);
    return;
  }
  const unsubscribe = cache.subscribe((event) => {
    if (event.query !== query) return;
    if (event.type === "removed") unsubscribe();
    if (event.type !== "observerRemoved") return;
    // O modo estrito do React desmonta e monta de novo em seguida.
    setTimeout(() => {
      if (query.getObserversCount() === 0) cache.remove(query);
    });
  });
}
