import type {
  IFieldMessage,
  IFormCheckboxOption,
  IMissingOptionsInput,
  IToggleOptionInput,
} from "./form-checkbox-group-field.interface";

// ui-registry: form-checkbox-group-field v0.6.0
function hasSameItems(value: readonly string[], other: readonly unknown[]) {
  if (value.length !== other.length) return false;
  return value.every((item) => other.includes(item));
}

// Valor salvo que saiu das opções vira caixa: escondido, iria no envio sem ninguém ver.
// O inicial continua na tela mesmo desmarcado, para dar para voltar atrás.
export function addMissingOptions({
  options,
  value,
  initialValue,
}: IMissingOptionsInput): IFormCheckboxOption[] {
  const known = new Set(options.map((option) => option.value));
  let saved: readonly unknown[] = value;
  if (Array.isArray(initialValue)) saved = [...initialValue, ...value];
  const visible = [...options];
  for (const entry of saved) {
    if (typeof entry !== "string" || known.has(entry)) continue;
    known.add(entry);
    visible.push({ label: entry, value: entry });
  }
  return visible;
}

// Ordem das opções, e não dos cliques: o React Hook Form compara listas pela ordem.
export function toggleOption({
  options,
  value,
  initialValue,
  option,
  isChecked,
}: IToggleOptionInput): string[] {
  const optionValues = options.map((entry) => entry.value);
  const next = optionValues.filter((entry) => {
    if (entry === option) return isChecked;
    return value.includes(entry);
  });
  // A API pode mandar outra ordem: voltar à mesma escolha volta ao valor inicial.
  if (Array.isArray(initialValue) && hasSameItems(next, initialValue)) {
    return [...initialValue];
  }
  return next;
}

// z.array(z.enum([...])) põe o erro na posição do item, e não no campo.
export function toFieldMessages(error: unknown): IFieldMessage[] {
  if (Array.isArray(error)) return error.flatMap(toFieldMessages);
  if (typeof error !== "object" || error === null) return [];
  if (!("message" in error) || typeof error.message !== "string") return [];
  if (!error.message) return [];
  return [{ message: error.message }];
}
