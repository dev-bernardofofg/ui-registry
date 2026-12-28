// Excel em português separa por ";", porque a vírgula é a decimal.
export const CSV_SEPARATOR = ";";
export const CSV_LINE_BREAK = "\r\n";
// Sem ele, o Excel lê o arquivo em outra codificação e troca os acentos.
export const CSV_BOM = "\uFEFF";
export const CSV_TYPE = "text/csv;charset=utf-8";
export const CSV_EXTENSION = ".csv";
export const QUOTED_PATTERN = /[";\r\n]/;
// O Excel executa como fórmula a célula que começa assim, mesmo entre aspas e depois de espaço.
export const FORMULA_PATTERN = /^\s*[=+\-@\t\r]/;
// -15, -1.234,56, -R$ 10,00 e +5% são valores, e não fórmula. O traço sozinho é "sem valor".
export const SAFE_TEXT_PATTERN =
  /^-$|^[+-]?\s?(?:R\$\s?)?(?:\d{1,3}(?:\.\d{3})+|\d+)(?:[.,]\d+)?\s?%?$/;
// O download já começou, mas o navegador ainda pode estar lendo o endereço.
export const REVOKE_DELAY_MS = 1000;

// ui-registry: data-table-export-csv v0.5.0
