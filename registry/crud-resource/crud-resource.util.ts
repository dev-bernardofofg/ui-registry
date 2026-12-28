import type { Mutation, QueryClient, QueryKey } from "@tanstack/react-query";

import type {
  IListPatchInput,
  IResourceUpdateInput,
} from "./crud-resource.interface";

// ui-registry: crud-resource v0.4.0
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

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

const isEmptyValue = (value: unknown) =>
  value === undefined ||
  value === null ||
  value === "" ||
  (Array.isArray(value) && value.length === 0);

// O registro inteiro, e não só os campos que a linha já tem: o opcional que estava vazio não vem nela.
// undefined: a resposta não diz como a linha ficou.
function patchRow(row: Record<string, unknown>, input: IListPatchInput) {
  const { changes, item } = input;
  const patched = { ...row, ...item };
  for (const key of Object.keys(changes)) {
    if (key in item || !(key in row)) continue;
    // Opcional que a pessoa esvaziou: a API pode deixá-lo fora da resposta. Preenchido, ela só não o devolveu.
    if (!isEmptyValue(changes[key])) return undefined;
    delete patched[key];
  }
  return patched;
}

// A lista com a linha já nova. undefined: não dá para saber qual é a linha, ou como ela ficou.
export function patchList(list: unknown, input: IListPatchInput): unknown {
  // Resposta de outro registro: a linha ficaria com o id dele.
  const { id = input.id } = input.item;
  if (String(id) !== String(input.id)) return undefined;
  if (Array.isArray(list)) {
    const isRow = (row: unknown): row is Record<string, unknown> =>
      isRecord(row) && String(row.id) === String(input.id);
    const row = list.find(isRow);
    if (!row) return undefined;
    const patched = patchRow(row, input);
    if (!patched) return undefined;
    return list.map((entry: unknown) => (isRow(entry) ? patched : entry));
  }
  if (!isRecord(list)) return undefined;
  const listKeys = Object.keys(list).filter((key) => Array.isArray(list[key]));
  const [rowsKey] = listKeys;
  // Com duas listas na resposta, o mesmo id pode ser de outra coisa.
  if (rowsKey === undefined || listKeys.length > 1) return undefined;
  const rows = patchList(list[rowsKey], input);
  if (!rows) return undefined;
  return { ...list, [rowsKey]: rows };
}
