import { ACCENT_PATTERN, SPACE_PATTERN } from "./form-combobox-field.constant";
import type { IFormComboboxOption } from "./form-combobox-field.interface";

// ui-registry: form-combobox-field v0.4.0
export const normalizeText = (text: string) =>
  text.normalize("NFD").replace(ACCENT_PATTERN, "").toLowerCase().trim();

// Todas as palavras da busca, em qualquer ordem, no rótulo.
export function filterOptions<TOption extends IFormComboboxOption>(
  options: readonly TOption[],
  search: string,
) {
  const terms = normalizeText(search).split(SPACE_PATTERN);
  return options.filter((option) => {
    const label = normalizeText(option.label);
    return terms.every((term) => label.includes(term));
  });
}

export const findOption = (
  options: readonly IFormComboboxOption[],
  value: string | undefined,
) => options.find((option) => option.value === value);

// Devolve a mesma lista quando não há nada novo: é o que encerra o ajuste durante o render.
export function rememberOptions(
  known: readonly IFormComboboxOption[],
  selected: readonly IFormComboboxOption[],
) {
  const news = selected.filter(
    (option) =>
      // Value repetido: só a primeira conta. Com as duas, o rótulo alternaria sem fim.
      findOption(selected, option.value) === option &&
      findOption(known, option.value)?.label !== option.label,
  );
  if (news.length === 0) return known;
  return [...known.filter(({ value }) => !findOption(news, value)), ...news];
}
