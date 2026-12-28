export const MAX_RETRIES = 2;

// ui-registry: query-provider v0.5.0
// O servidor ainda pode responder se a pessoa esperar. Os outros 4xx dão o mesmo erro de novo.
export const RETRYABLE_CLIENT_STATUSES: readonly number[] = [408, 429];
export const SERVER_ERROR_STATUS = 500;
// Sem resposta: falta de conexão ou tempo esgotado.
export const NO_RESPONSE_STATUS = 0;

export const SCHEMA_ERROR_NAME = "ZodError";
