import type {
  IFieldMessage,
  IToggleValueInput,
} from "./form-multi-select-field.interface";

// ui-registry: form-multi-select-field v0.5.0
function hasSameItems(value: readonly string[], other: readonly unknown[]) {
  if (value.length !== other.length) return false;
  return value.every((item) => other.includes(item));
}

// Ordem das opções, e não dos cliques: o React Hook Form compara listas pela ordem.
export function toggleValue({
  options,
  value,
  initialValue,
  option,
}: IToggleValueInput): string[] {
  let selected = [...value, option];
  if (value.includes(option)) {
    selected = value.filter((entry) => entry !== option);
  }
  const optionValues = [...new Set(options.map((entry) => entry.value))];
  const next = [
    ...optionValues.filter((entry) => selected.includes(entry)),
    // Valor que saiu das opções continua na tela, como etiqueta.
    ...selected.filter((entry) => !optionValues.includes(entry)),
  ];
  // A API pode mandar outra ordem: voltar à mesma escolha volta ao valor inicial.
  if (Array.isArray(initialValue) && hasSameItems(next, initialValue)) {
    return [...initialValue];
  }
  return next;
}

export function toCountText(count: number) {
  if (count === 1) return "1 selecionado";
  return `${count} selecionados`;
}

// z.array(z.enum([...])) põe o erro na posição do item, e não no campo.
export function toFieldMessages(error: unknown): IFieldMessage[] {
  if (Array.isArray(error)) return error.flatMap(toFieldMessages);
  if (typeof error !== "object" || error === null) return [];
  if (!("message" in error) || typeof error.message !== "string") return [];
  if (!error.message) return [];
  return [{ message: error.message }];
}
