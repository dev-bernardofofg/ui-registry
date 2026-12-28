import type { Mutation, QueryClient, QueryKey } from "@tanstack/react-query";

import {
  FIELD_LIST_KEYS,
  FIELD_NAME_KEYS,
  NOT_FOUND_STATUS,
} from "./crud-resource.constant";
import type {
  IListPatchInput,
  IResourceUpdateInput,
} from "./crud-resource.interface";

// ui-registry: crud-resource v0.4.0
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

// ApiError e Response têm status no próprio objeto. O axios, em response.
export function isNotFoundError(error: unknown) {
  if (!isRecord(error)) return false;
  if (error.status === NOT_FOUND_STATUS) return true;
  return isRecord(error.response) && error.response.status === NOT_FOUND_STATUS;
}

const isFieldEntry = (entry: unknown) =>
  isRecord(entry) && FIELD_NAME_KEYS.some((key) => Boolean(entry[key]));

// Os formatos que o api-client lê. "errors" com textos soltos não diz campo nenhum.
const hasFieldErrors = (body: unknown): boolean => {
  if (!isRecord(body)) return false;
  if (hasFieldErrors(body.error)) return true;
  const { fieldErrors, errors, fields } = body;
  const hasFieldRecord = [fieldErrors, errors, fields].some(
    (value) =>
      isRecord(value) && !Array.isArray(value) && Object.keys(value).length > 0,
  );
  if (hasFieldRecord) return true;
  return FIELD_LIST_KEYS.some((key) => {
    const value = body[key];
    return Array.isArray(value) && value.some(isFieldEntry);
  });
};

// 404 com erro de campo fala de outro registro, como a cidade escolhida: a pessoa precisa ver o campo.
export function isGoneError(error: unknown) {
  if (!isNotFoundError(error) || !isRecord(error)) return false;
  const sources = [error, error.body];
  // O axios põe o corpo em response.data.
  if (isRecord(error.response)) sources.push(error.response.data);
  return !sources.some(hasFieldErrors);
}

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
