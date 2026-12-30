import {
  CSV_BOM,
  CSV_EXTENSION,
  CSV_LINE_BREAK,
  CSV_SEPARATOR,
  CSV_TYPE,
  FORMULA_PATTERN,
  QUOTED_PATTERN,
  REVOKE_DELAY_MS,
  SAFE_TEXT_PATTERN,
} from "./data-table-export-csv.constant";
import type { CsvValue, ICsvInput } from "./data-table-export-csv.interface";

// ui-registry: data-table-export-csv v0.6.1
function neutralizeFormula(text: string) {
  if (!FORMULA_PATTERN.test(text) || SAFE_TEXT_PATTERN.test(text)) {
    return text;
  }
  return `'${text}`;
}

export function toCsvCell(value: CsvValue) {
  if (value === null || value === undefined) return "";
  if (typeof value === "boolean") return value ? "Sim" : "Não";
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return "";
    // Vírgula decimal, sem ponto de milhar: o Excel em português lê como número.
    return String(value).replace(".", ",");
  }
  const text = neutralizeFormula(value);
  if (!QUOTED_PATTERN.test(text)) return text;
  return `"${text.replace(/"/g, '""')}"`;
}

export function toCsv<TData>({ rows, columns }: ICsvInput<TData>) {
  const lines = [
    columns.map(({ header }) => toCsvCell(header)),
    ...rows.map((row) =>
      columns.map(({ getValue }) => toCsvCell(getValue(row))),
    ),
  ];
  return lines.map((cells) => cells.join(CSV_SEPARATOR)).join(CSV_LINE_BREAK);
}

export function downloadCsv(name: string, csv: string) {
  const url = URL.createObjectURL(new Blob([CSV_BOM, csv], { type: CSV_TYPE }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name.endsWith(CSV_EXTENSION)
    ? name
    : `${name}${CSV_EXTENSION}`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
}
