import type { z } from "zod";

import {
  ABORT_ERROR_NAME,
  ABORT_MESSAGE,
  INVALID_RESPONSE_MESSAGE,
  JSON_CONTENT_TYPE,
  NO_CONNECTION_MESSAGE,
  NO_RESPONSE_STATUS,
  TIMEOUT_ERROR_NAME,
  TIMEOUT_MESSAGE,
} from "./api-client.constant";
import { ApiError, toApiError } from "./api-client.error";
import type {
  IApiClient,
  IApiClientOptions,
  IApiParseOptions,
  IApiRequestInit,
  IApiRequestOptions,
  IApiSchemaOptions,
  IApiWriteOptions,
} from "./api-client.interface";
import {
  isAbortError,
  isRawBody,
  isRecord,
  readBody,
  readFieldErrors,
  toErrorMessage,
  toRequestUrl,
} from "./api-client.util";

// ui-registry: api-client v0.6.0
function toConnectionError(error: unknown, url: string, signal?: AbortSignal) {
  // O TanStack Query reconhece o próprio cancelamento: ele não é uma falha.
  if (isAbortError(error)) return error;
  const isTimeout = isRecord(error) && error.name === TIMEOUT_ERROR_NAME;
  // Com controller.abort("motivo"), o fetch rejeita com o próprio motivo.
  if (signal?.aborted && !isTimeout) {
    return new DOMException(ABORT_MESSAGE, ABORT_ERROR_NAME);
  }
  let message = NO_CONNECTION_MESSAGE;
  if (isTimeout) message = TIMEOUT_MESSAGE;
  return new ApiError({
    status: NO_RESPONSE_STATUS,
    message,
    url,
    cause: error,
  });
}

export function createApiClient({
  baseUrl,
  getHeaders,
  credentials,
  fetch: customFetch,
}: IApiClientOptions): IApiClient {
  const toHeaders = async (body: unknown, ownHeaders?: HeadersInit) => {
    const baseHeaders = await getHeaders?.();
    const headers = new Headers(baseHeaders);
    // O navegador põe o tipo certo. Do texto, só quem chama sabe o tipo.
    if (isRawBody(body) && typeof body !== "string") {
      headers.delete("Content-Type");
    }
    if (!headers.has("Accept")) headers.set("Accept", JSON_CONTENT_TYPE);
    if (body !== undefined && !isRawBody(body)) {
      headers.set("Content-Type", JSON_CONTENT_TYPE);
    }
    new Headers(ownHeaders).forEach((value, name) => headers.set(name, value));
    return headers;
  };

  const request = async (
    path: string,
    {
      method = "GET",
      searchParams,
      headers: ownHeaders,
      body,
      signal,
    }: IApiRequestOptions = {},
  ) => {
    const url = toRequestUrl(baseUrl, path, searchParams);
    const init: IApiRequestInit = { method, signal, credentials };
    try {
      init.headers = await toHeaders(body, ownHeaders);
      if (isRawBody(body)) init.body = body;
      else if (body !== undefined) init.body = JSON.stringify(body);
    } catch (error) {
      // Se a renovação do token falhou com 401, o status continua 401.
      throw isAbortError(error) ? error : toApiError(error);
    }
    if (body instanceof ReadableStream) init.duplex = "half";

    // Lido a cada chamada: teste e ferramenta trocam o fetch global depois.
    const send = customFetch || fetch;
    let response: Response;
    let errorBody: unknown;
    try {
      response = await send(url, init);
      if (response.ok) return response;
      errorBody = await readBody(response);
    } catch (error) {
      throw toConnectionError(error, url, signal);
    }
    const { status } = response;
    throw new ApiError({
      status,
      message: toErrorMessage(status, errorBody),
      body: errorBody,
      url,
      fieldErrors: readFieldErrors(errorBody),
    });
  };

  const requestData = async (
    path: string,
    { schema, ...options }: IApiParseOptions,
  ) => {
    const url = toRequestUrl(baseUrl, path, options.searchParams);
    const response = await request(path, options);
    let body: unknown;
    try {
      body = await readBody(response);
    } catch (error) {
      throw toConnectionError(error, url, options.signal);
    }
    if (!schema) return body;

    const result = await schema.safeParseAsync(body);
    if (result.success) return result.data;
    throw new ApiError({
      status: response.status,
      message: INVALID_RESPONSE_MESSAGE,
      body,
      url,
      cause: result.error,
    });
  };

  const createMethod = (method: string) => {
    function send<TSchema extends z.ZodType>(
      path: string,
      options: IApiWriteOptions & IApiSchemaOptions<TSchema>,
    ): Promise<z.output<TSchema>>;
    function send(path: string, options?: IApiWriteOptions): Promise<unknown>;
    function send(path: string, options: IApiParseOptions = {}) {
      return requestData(path, { ...options, method });
    }
    return send;
  };

  return {
    get: createMethod("GET"),
    post: createMethod("POST"),
    put: createMethod("PUT"),
    patch: createMethod("PATCH"),
    delete: createMethod("DELETE"),
    request,
  };
}
