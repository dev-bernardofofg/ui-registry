import { DEFAULT_ERROR_MESSAGE } from "./query-state.constant";

// ui-registry: query-state v0.6.0
export const isEmptyList = (data: unknown) =>
  Array.isArray(data) && data.length === 0;

export const toDefaultErrorMessage = () => DEFAULT_ERROR_MESSAGE;

// O botão some quando a busca dá certo, e o foco iria para o body.
export function keepFocus(
  container: HTMLElement | null,
  origin: Element | null,
) {
  const { activeElement, body } = document;
  if (activeElement !== origin && activeElement !== body) return;
  container?.focus({ preventScroll: true });
}
