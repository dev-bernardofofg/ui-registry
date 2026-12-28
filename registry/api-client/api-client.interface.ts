import type { z } from "zod";

// ui-registry: api-client v0.3.0
export type SearchParamValue = string | number | boolean | null | undefined;

export type SearchParams = Readonly<
  Record<string, SearchParamValue | readonly SearchParamValue[]>
>;

// O caminho do campo, com ponto: "address.zip".
export type FieldErrors = Record<string, string>;

export interface IApiErrorInput {
  status: number;
  message: string;
  body?: unknown;
  url?: string;
  fieldErrors?: FieldErrors;
  cause?: unknown;
}

export interface IApiErrorParts {
  status: number;
  body: unknown;
  url: string;
  // De onde saem o texto e os campos.
  source: unknown;
  isHttpError: boolean;
}

export interface IApiClientOptions {
  baseUrl: string;
  // Roda a cada chamada: o token nunca fica guardado aqui.
  getHeaders?: () => HeadersInit | Promise<HeadersInit>;
  credentials?: RequestCredentials;
  fetch?: typeof fetch;
}

export interface IApiReadOptions {
  searchParams?: SearchParams;
  headers?: HeadersInit;
  signal?: AbortSignal;
}

// O navegador exige "half" para enviar um stream, e o tipo do TypeScript não tem o campo.
export interface IApiRequestInit extends RequestInit {
  duplex?: "half";
}

export interface IApiWriteOptions extends IApiReadOptions {
  body?: unknown;
}

export interface IApiRequestOptions extends IApiWriteOptions {
  method?: string;
}

export interface IApiSchemaOptions<TSchema extends z.ZodType> {
  schema: TSchema;
}

export interface IApiParseOptions extends IApiRequestOptions {
  schema?: z.ZodType;
}

export interface IApiMethod<TOptions> {
  <TSchema extends z.ZodType>(
    path: string,
    options: TOptions & IApiSchemaOptions<TSchema>,
  ): Promise<z.output<TSchema>>;
  // Sem schema, ninguém conferiu o que veio.
  (path: string, options?: TOptions): Promise<unknown>;
}

export interface IApiClient {
  get: IApiMethod<IApiReadOptions>;
  post: IApiMethod<IApiWriteOptions>;
  put: IApiMethod<IApiWriteOptions>;
  patch: IApiMethod<IApiWriteOptions>;
  delete: IApiMethod<IApiWriteOptions>;
  request: (path: string, options?: IApiRequestOptions) => Promise<Response>;
}
