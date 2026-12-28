import {
  DISPOSITION_HEADER,
  DOTS_ONLY_PATTERN,
  ESCAPED_CHARACTER_PATTERN,
  EXTENDED_NAME_KEY,
  EXTENDED_VALUE_PATTERN,
  HEX_RADIX,
  HIDDEN_CHARACTERS_PATTERN,
  HTML_NAME_PATTERN,
  HTML_TYPE,
  JSON_NAME_PATTERN,
  JSON_TYPE_PATTERN,
  MAX_BYTE,
  PARAMETER_PATTERN,
  PATH_PATTERN,
  PERCENT_BYTE_PATTERN,
  PLAIN_NAME_KEY,
  QUOTES_PATTERN,
  REVOKE_DELAY_MS,
  SPACES_PATTERN,
  UTF_8,
} from "./download-file.constant";
import type { IDownloadedFile } from "./download-file.interface";

// ui-registry: download-file v0.4.0
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

// Um caractere por byte, que é como o cabeçalho chega e como o "%C3" se lê.
const toByteText = (text: string) =>
  text.replace(PERCENT_BYTE_PATTERN, (_match, hex: string) =>
    String.fromCharCode(parseInt(hex, HEX_RADIX)),
  );

// null: os bytes não são UTF-8.
function decodeUtf8(byteText: string) {
  const codes = Array.from(byteText, (character) => character.charCodeAt(0));
  if (codes.some((code) => code > MAX_BYTE)) return null;
  try {
    return new TextDecoder(UTF_8, { fatal: true }).decode(
      Uint8Array.from(codes),
    );
  } catch {
    return null;
  }
}

function readParameters(disposition: string) {
  const parameters = new Map<string, string>();
  for (const [, name = "", value = ""] of disposition.matchAll(
    PARAMETER_PATTERN,
  )) {
    const key = name.toLowerCase();
    if (parameters.has(key)) continue;
    const text = value.trim().replace(QUOTES_PATTERN, "");
    parameters.set(key, text.replace(ESCAPED_CHARACTER_PATTERN, "$1"));
  }
  return parameters;
}

function readExtendedName(value = "") {
  const [, charset = "", text = ""] = EXTENDED_VALUE_PATTERN.exec(value) || [];
  const byteText = toByteText(text);
  if (charset.toLowerCase() !== UTF_8) return byteText;
  return decodeUtf8(byteText) || "";
}

// Muita API manda UTF-8 ou "%C3%B3" aqui, e "relatório" apareceria como "relatÃ³rio".
const readPlainName = (value = "") => decodeUtf8(toByteText(value)) || value;

// "": sem nome que sirva.
export function readFileName(disposition: string) {
  const parameters = readParameters(disposition);
  const name =
    readExtendedName(parameters.get(EXTENDED_NAME_KEY)) ||
    readPlainName(parameters.get(PLAIN_NAME_KEY));
  const fileName = name
    .replace(SPACES_PATTERN, " ")
    .replace(HIDDEN_CHARACTERS_PATTERN, "")
    .replace(PATH_PATTERN, "")
    .trim();
  if (DOTS_ONLY_PATTERN.test(fileName)) return "";
  return fileName;
}

// Página de login ou { "success": false } com status 200. Com Content-Disposition, a API diz que é o arquivo.
export function isFileOfType(
  { blob, disposition }: IDownloadedFile,
  fileName: string,
) {
  if (disposition) return true;
  if (blob.type.includes(HTML_TYPE)) return HTML_NAME_PATTERN.test(fileName);
  if (JSON_TYPE_PATTERN.test(blob.type))
    return JSON_NAME_PATTERN.test(fileName);
  return true;
}

// Headers e AxiosHeaders têm get(). O axios antigo entrega um objeto com chaves em minúsculas.
export function readDisposition(headers: unknown) {
  if (!isRecord(headers)) return "";
  let value = headers[DISPOSITION_HEADER];
  if (typeof headers.get === "function")
    value = headers.get(DISPOSITION_HEADER);
  if (typeof value !== "string") return "";
  return value;
}

export function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
}
