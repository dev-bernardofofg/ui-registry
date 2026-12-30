import {
  ABORT_ERROR_NAMES,
  DEFAULT_ERROR_MESSAGE,
  FIELD_ERRORS_KEYS,
  FIELD_MESSAGE_KEYS,
  FIELD_NAME_KEYS,
  LEADING_SLASHES_PATTERN,
  LIST_ONLY_KEYS,
  LOCATION_KEY,
  LOCATION_SOURCES,
  MARKUP_PATTERN,
  MAX_MESSAGE_LENGTH,
  MESSAGE_KEYS,
  SERVER_ERROR_MESSAGE,
  SERVER_ERROR_STATUS,
  STATUS_MESSAGES,
  TRAILING_SLASHES_PATTERN,
} from "./api-client.constant";
import type { FieldErrors, SearchParams } from "./api-client.interface";

// ui-registry: api-client v0.6.1
export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const isAbortError = (error: unknown) =>
  isRecord(error) && ABORT_ERROR_NAMES.includes(error.name);

// new URL("/clients", "https://site/v1") jogaria fora o "/v1".
export function toRequestUrl(
  baseUrl: string,
  path: string,
  searchParams: SearchParams = {},
) {
  const base = baseUrl.replace(TRAILING_SLASHES_PATTERN, "");
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(searchParams)) {
    for (const entry of [value].flat()) {
      if (entry === undefined || entry === null) continue;
      query.append(name, String(entry));
    }
  }

  let url = base;
  if (path) url = `${base}/${path.replace(LEADING_SLASHES_PATTERN, "")}`;
  const queryText = query.toString();
  if (!queryText) return url;
  if (url.includes("?")) return `${url}&${queryText}`;
  return `${url}?${queryText}`;
}

// O navegador preenche o Content-Type destes. O do FormData leva o separador das partes.
export const isRawBody = (body: unknown): body is BodyInit =>
  typeof body === "string" ||
  body instanceof FormData ||
  body instanceof Blob ||
  body instanceof URLSearchParams ||
  body instanceof ArrayBuffer ||
  ArrayBuffer.isView(body) ||
  body instanceof ReadableStream;

// Texto quando a resposta não é JSON, e undefined quando ela é vazia.
export async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return undefined;
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("json")) return text;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function toReadableText(value: unknown): string {
  if (Array.isArray(value)) {
    return toReadableText(
      value.filter((entry) => typeof entry === "string").join(" "),
    );
  }
  if (typeof value !== "string") return "";
  const text = value.trim();
  if (text.length > MAX_MESSAGE_LENGTH || MARKUP_PATTERN.test(text)) return "";
  return text;
}

export function readBodyMessage(body: unknown): string {
  if (!isRecord(body)) return toReadableText(body);
  for (const key of MESSAGE_KEYS) {
    const value = body[key];
    const message = isRecord(value)
      ? readBodyMessage(value)
      : toReadableText(value);
    if (message) return message;
  }
  return "";
}

export function toErrorMessage(status: number, body: unknown) {
  // O texto de um erro interno costuma citar tabela, rota ou código.
  if (status >= SERVER_ERROR_STATUS) return SERVER_ERROR_MESSAGE;
  return (
    readBodyMessage(body) || STATUS_MESSAGES[status] || DEFAULT_ERROR_MESSAGE
  );
}

function toFieldName(value: unknown) {
  if (Array.isArray(value)) return value.map(String).join(".");
  if (typeof value === "string") return value;
  return "";
}

function withoutSource(path: unknown): unknown {
  if (!Array.isArray(path) || path.length === 1) return path;
  if (!LOCATION_SOURCES.includes(path[0])) return path;
  return path.slice(1);
}

function toFieldMessage(value: unknown) {
  if (Array.isArray(value)) return toReadableText(value[0]);
  return toReadableText(value);
}

// [{ path: ["address", "zip"], message: "..." }]
function readFieldList(list: unknown[]) {
  const entries: [string, string][] = [];
  for (const item of list) {
    if (!isRecord(item)) continue;
    const nameKey = FIELD_NAME_KEYS.find((key) => item[key]);
    const messageKey = FIELD_MESSAGE_KEYS.find((key) => item[key]);
    if (!nameKey || !messageKey) continue;
    let path = item[nameKey];
    if (nameKey === LOCATION_KEY) path = withoutSource(path);
    const name = toFieldName(path);
    const message = toFieldMessage(item[messageKey]);
    if (name && message) entries.push([name, message]);
  }
  return entries;
}

// { email: "..." } ou { email: ["...", "..."] }
function readFieldRecord(record: Record<string, unknown>) {
  const entries: [string, string][] = [];
  for (const [name, value] of Object.entries(record)) {
    const message = toFieldMessage(value);
    if (message) entries.push([name, message]);
  }
  return entries;
}

export function readFieldErrors(body: unknown): FieldErrors | undefined {
  if (!isRecord(body)) return undefined;
  for (const key of FIELD_ERRORS_KEYS) {
    const value = body[key];
    if (isRecord(value)) {
      // { error: { fieldErrors: {} } }: "message" ali dentro não é campo.
      const nested = readFieldErrors(value);
      if (nested) return nested;
    }
    if (key === "error") continue;

    let entries: [string, string][] = [];
    if (Array.isArray(value)) entries = readFieldList(value);
    if (isRecord(value) && !LIST_ONLY_KEYS.includes(key)) {
      entries = readFieldRecord(value);
    }
    if (entries.length === 0) continue;
    // A API pode repetir o campo: vale o primeiro erro, e não o último.
    const fieldErrors = new Map<string, string>();
    for (const [name, message] of entries) {
      if (!fieldErrors.has(name)) fieldErrors.set(name, message);
    }
    return Object.fromEntries(fieldErrors);
  }
  return undefined;
}
