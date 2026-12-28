import {
  MAX_RETRIES,
  NO_RESPONSE_STATUS,
  RETRYABLE_CLIENT_STATUSES,
  SCHEMA_ERROR_NAME,
  SERVER_ERROR_STATUS,
} from "./query-client.constant";

// ui-registry: query-provider v0.3.0
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

// ApiError e Response têm status no próprio objeto. O axios, em response.
export function readErrorStatus(error: unknown) {
  if (!isRecord(error)) return undefined;
  if (typeof error.status === "number") return error.status;
  const { response } = error;
  if (isRecord(response) && typeof response.status === "number") {
    return response.status;
  }
  return undefined;
}

function isRetryable(error: unknown) {
  if (isRecord(error) && error.name === SCHEMA_ERROR_NAME) return false;
  const status = readErrorStatus(error);
  if (status === undefined || status === NO_RESPONSE_STATUS) return true;
  return (
    status >= SERVER_ERROR_STATUS || RETRYABLE_CLIENT_STATUSES.includes(status)
  );
}

export function shouldRetryRequest(failureCount: number, error: unknown) {
  // No servidor, a espera entre as tentativas seguraria a página inteira.
  if (typeof window === "undefined") return false;
  return failureCount < MAX_RETRIES && isRetryable(error);
}
