import type { FieldErrors, FieldPath, FieldValues } from "react-hook-form";

import {
  compareFieldNames,
  findFieldPattern,
  isCoveredBy,
  toPositions,
} from "@/lib/field-pattern.util";

import type {
  ErrorLabel,
  IErrorEntry,
  IErrorLine,
  IErrorLinesInput,
} from "./form-error-summary.interface";

// ui-registry: form-error-summary v0.5.0
// Dentro de um erro, estas chaves não são campos.
const ERROR_KEYS = ["message", "ref", "root", "type", "types"];
const ROOT_NAME_PATTERN = /^root(?:\.|$)/;
const ARRAY_ROOT_PATTERN = /\.root$/;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

// O `type` do erro é texto. Um campo chamado "type" guarda um objeto.
const isErrorNode = (node: Record<string, unknown>) =>
  typeof node.message === "string" || typeof node.type === "string";

function toEntryName(path: string) {
  if (ROOT_NAME_PATTERN.test(path)) return "";
  return path.replace(ARRAY_ROOT_PATTERN, "");
}

function readNode(node: unknown, path: string): IErrorEntry[] {
  if (!isRecord(node)) return [];
  const entries: IErrorEntry[] = [];
  const isError = isErrorNode(node);
  if (isError) {
    let message = "";
    if (typeof node.message === "string") message = node.message;
    entries.push({ name: toEntryName(path), message });
  }
  for (const [key, child] of Object.entries(node)) {
    // Erro da lista inteira convive com o das linhas: { root: {...}, 0: {...} }.
    if (isError && key !== "root" && ERROR_KEYS.includes(key)) continue;
    let childPath = key;
    if (path) childPath = `${path}.${key}`;
    entries.push(...readNode(child, childPath));
  }
  return entries;
}

// Um item por erro. `refine` sem `path` chega na chave "", e também é erro geral.
export const toErrorEntries = (errors: FieldErrors) => readNode(errors, "");

// O que os campos da tela não mostram: erro geral, `refine` sem `path` e campo fora de `fields`.
export const toUncoveredErrors = (
  errors: FieldErrors,
  fields: readonly string[],
) => toErrorEntries(errors).filter(({ name }) => !isCoveredBy(fields, name));

export const isFieldName = <TFieldValues extends FieldValues>(
  name: string,
): name is FieldPath<TFieldValues> => name !== "";

function toLabel(label: ErrorLabel | undefined, name: string) {
  if (typeof label === "function") return label(...toPositions(name));
  return label || "";
}

export function toErrorLines({
  errors,
  labels,
}: IErrorLinesInput): IErrorLine[] {
  const patterns = Object.keys(labels);
  const lines = toErrorEntries(errors).map((entry) => {
    const pattern = findFieldPattern(patterns, entry.name) || "";
    return { ...entry, label: toLabel(labels[pattern], entry.name) };
  });
  const general = lines.filter(({ name }) => !name);
  const fields = lines.filter(({ name }) => name);
  fields.sort((first, second) =>
    compareFieldNames(patterns, first.name, second.name),
  );
  return [...general, ...fields];
}

export function toLineText({ label, message }: IErrorLine) {
  if (!label) return message;
  if (!message) return label;
  return `${label}: ${message}`;
}
