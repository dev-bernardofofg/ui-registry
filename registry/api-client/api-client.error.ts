import {
  API_ERROR_NAME,
  DEFAULT_ERROR_MESSAGE,
  NO_CONNECTION_MESSAGE,
  NO_RESPONSE_STATUS,
} from "./api-client.constant";
import type {
  FieldErrors,
  IApiErrorInput,
  IApiErrorParts,
} from "./api-client.interface";
import {
  isRecord,
  readBodyMessage,
  readFieldErrors,
  toErrorMessage,
} from "./api-client.util";

// ui-registry: api-client v0.5.0
export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;
  readonly url: string;
  readonly fieldErrors?: FieldErrors;

  constructor({
    status,
    message,
    body,
    url = "",
    fieldErrors,
    cause,
  }: IApiErrorInput) {
    super(message);
    this.name = API_ERROR_NAME;
    this.status = status;
    this.body = body;
    this.url = url;
    this.fieldErrors = fieldErrors;
    // O segundo parâmetro do Error só existe a partir da lib ES2022.
    if (cause !== undefined) {
      Object.defineProperty(this, "cause", { value: cause });
    }
  }
}

// O axios põe a resposta em error.response, e o corpo dela em data.
function readErrorParts(error: unknown): IApiErrorParts {
  const parts: IApiErrorParts = {
    status: NO_RESPONSE_STATUS,
    body: undefined,
    url: "",
    source: undefined,
    isHttpError: false,
  };
  if (!isRecord(error)) return parts;

  parts.isHttpError = error.isAxiosError === true;
  if (isRecord(error.config) && typeof error.config.url === "string") {
    parts.url = error.config.url;
  }
  const { response } = error;
  if (isRecord(response) && typeof response.status === "number") {
    const { status, data } = response;
    return { ...parts, status, body: data, source: data, isHttpError: true };
  }
  // Response lançada, ou a cópia simples que chega de uma Server Action.
  if (typeof error.status !== "number") return parts;
  const { status, body, name } = error;
  if (typeof error.url === "string") parts.url = error.url;
  // O texto de um Error comum é técnico: "Request failed with status code 409".
  const isTechnical = error instanceof Error && name !== API_ERROR_NAME;
  const source = isTechnical ? body : error;
  return { ...parts, status, body, source, isHttpError: true };
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  const { status, body, url, source, isHttpError } = readErrorParts(error);
  let message = DEFAULT_ERROR_MESSAGE;
  if (isHttpError) message = readBodyMessage(source) || NO_CONNECTION_MESSAGE;
  if (status !== NO_RESPONSE_STATUS) message = toErrorMessage(status, source);
  return new ApiError({
    status,
    message,
    body,
    url,
    fieldErrors: readFieldErrors(source),
    cause: error,
  });
}
