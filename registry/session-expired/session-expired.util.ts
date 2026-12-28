import {
  PLACEHOLDER_ORIGIN,
  TRAILING_SLASHES_PATTERN,
  UNAUTHORIZED_STATUS,
} from "./session-expired.constant";

// ui-registry: session-expired v0.3.0
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

// O status fica no próprio erro (ApiError, Response) ou em response (axios).
export function isUnauthorized(error: unknown) {
  if (!isRecord(error)) return false;
  if (error.status === UNAUTHORIZED_STATUS) return true;
  return (
    isRecord(error.response) && error.response.status === UNAUTHORIZED_STATUS
  );
}

export function readRequestUrl(error: unknown) {
  if (!isRecord(error)) return "";
  for (const source of [error, error.config, error.response]) {
    if (isRecord(source) && typeof source.url === "string") return source.url;
  }
  return "";
}

// "//site.com", "/\site.com" e "/x/..//site.com" começam com barra e levam para fora.
export function toInternalPath(value: unknown) {
  if (typeof value !== "string" || !value.startsWith("/")) return null;
  let url: URL;
  try {
    url = new URL(value, PLACEHOLDER_ORIGIN);
  } catch {
    return null;
  }
  if (url.origin !== PLACEHOLDER_ORIGIN) return null;
  const path = `${url.pathname}${url.search}${url.hash}`;
  if (path.startsWith("//")) return null;
  return path;
}

const trimPath = (path: string) => path.replace(TRAILING_SLASHES_PATTERN, "");

export const isSamePath = (path: string, otherPath: string) =>
  trimPath(path) === trimPath(otherPath);
