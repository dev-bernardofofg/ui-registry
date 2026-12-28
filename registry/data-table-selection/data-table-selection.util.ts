import {
  BULK_ERROR_TEXT,
  NAVIGATION_DIGEST_PREFIX,
} from "./data-table-selection.constant";
import type {
  IBulkAction,
  IBulkOutcome,
} from "./data-table-selection.interface";

// ui-registry: data-table-selection v0.3.0
export function toggleIds(
  selectedIds: string[],
  ids: string[],
  isSelected: boolean,
) {
  const others = selectedIds.filter((id) => !ids.includes(id));
  if (!isSelected) return others;
  return [...others, ...ids];
}

export function getPageCheckState(selectedIds: string[], pageIds: string[]) {
  const selectedCount = pageIds.filter((id) => selectedIds.includes(id)).length;
  if (selectedCount === 0) return false;
  if (selectedCount === pageIds.length) return true;
  return "indeterminate";
}

// "Todos" é só a página: o texto diz quantas linhas, para ninguém achar que marcou a lista inteira.
export function toPageLabel(count: number) {
  if (count === 0) return "Nenhuma linha desta página pode ser marcada";
  if (count === 1) return "Marcar a linha desta página";
  return `Marcar as ${count} linhas desta página`;
}

export function toCountText(count: number) {
  if (count === 0) return "Nenhuma linha marcada";
  if (count === 1) return "1 linha marcada, somando todas as páginas";
  return `${count} linhas marcadas, somando todas as páginas`;
}

export function toFailureText(count: number) {
  if (count === 0) return "";
  if (count === 1) return "1 linha não foi concluída e continua marcada.";
  return `${count} linhas não foram concluídas e continuam marcadas.`;
}

// redirect() e notFound() do Next.js funcionam lançando erro: engolir impediria a navegação.
export const isNavigationError = (error: unknown) =>
  error instanceof Error &&
  "digest" in error &&
  String(error.digest).startsWith(NAVIGATION_DIGEST_PREFIX);

// doneIds só tem o que foi enviado: a pessoa pode ter marcado outra linha enquanto a ação rodava.
export async function runBulkAction(
  run: IBulkAction["run"],
  ids: string[],
): Promise<IBulkOutcome> {
  try {
    const result = await run(ids);
    if (result === false) return { doneIds: [], text: "" };
    // Cliente HTTP sem tipo devolve null ou { deleted: 2 }: a ação deu certo, e avisar falha faria a pessoa repetir.
    if (
      !result ||
      typeof result !== "object" ||
      !Array.isArray(result.failedIds)
    ) {
      return { doneIds: ids, text: "" };
    }
    const { failedIds } = result;
    const doneIds = ids.filter((id) => !failedIds.includes(id));
    // Houve falha, e nenhum id bate com os enviados: não dá para saber o que passou.
    if (failedIds.length > 0 && doneIds.length === ids.length) {
      return { doneIds: [], text: BULK_ERROR_TEXT };
    }
    return { doneIds, text: toFailureText(ids.length - doneIds.length) };
  } catch (error) {
    if (isNavigationError(error)) throw error;
    return { doneIds: [], text: BULK_ERROR_TEXT };
  }
}
