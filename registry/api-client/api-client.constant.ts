export const API_ERROR_NAME = "ApiError";
// Sem resposta: falta de conexão, CORS ou tempo esgotado.
export const NO_RESPONSE_STATUS = 0;
export const SERVER_ERROR_STATUS = 500;

// ui-registry: api-client v0.6.1
export const ABORT_ERROR_NAMES: readonly unknown[] = [
  "AbortError",
  // axios
  "CanceledError",
];
export const ABORT_ERROR_NAME = "AbortError";
export const ABORT_MESSAGE = "A chamada foi cancelada.";
export const TIMEOUT_ERROR_NAME = "TimeoutError";

export const DEFAULT_ERROR_MESSAGE = "Algo deu errado. Tente de novo.";
export const NO_CONNECTION_MESSAGE =
  "Não foi possível falar com o servidor. Confira a conexão e tente de novo.";
export const TIMEOUT_MESSAGE =
  "O servidor demorou demais para responder. Tente de novo.";
export const SERVER_ERROR_MESSAGE =
  "O servidor não conseguiu responder. Tente de novo em instantes.";
export const INVALID_RESPONSE_MESSAGE =
  "O servidor respondeu em um formato inesperado.";
// Quando a API não manda texto que dê para mostrar.
export const STATUS_MESSAGES: Record<number, string> = {
  400: "Confira os dados e tente de novo.",
  401: "Entre na sua conta para continuar.",
  403: "Você não tem permissão para fazer isso.",
  404: "Não encontramos o que você pediu.",
  409: "Este registro mudou ou já existe. Atualize a página e tente de novo.",
  413: "O arquivo é grande demais.",
  422: "Confira os dados e tente de novo.",
  429: "Muitas tentativas seguidas. Espere um pouco e tente de novo.",
};

// Onde as APIs costumam pôr o texto e os campos do erro, em ordem de preferência.
export const MESSAGE_KEYS: readonly string[] = [
  "message",
  "detail",
  "error",
  "title",
];
export const FIELD_ERRORS_KEYS: readonly string[] = [
  "fieldErrors",
  "errors",
  "issues",
  "fields",
  "details",
  "detail",
  "error",
];
// Como objeto, trazem dados soltos sobre o erro, e não campos.
export const LIST_ONLY_KEYS: readonly string[] = ["details", "detail"];
export const FIELD_NAME_KEYS: readonly string[] = [
  "path",
  "field",
  "property",
  "loc",
];
export const FIELD_MESSAGE_KEYS: readonly string[] = ["message", "msg"];

export const MAX_MESSAGE_LENGTH = 300;
// Página de erro do proxy ou JSON sem Content-Type: não é texto para a tela.
export const MARKUP_PATTERN = /^\s*[<{[]/;
export const TRAILING_SLASHES_PATTERN = /\/+$/;
// Com base vazia, "/\\site.com" e "/<tab>/site.com" são endereço de outro site.
export const LEADING_SLASHES_PATTERN = /^[\\/\s]+/;

// FastAPI: { loc: ["body", "email"] }. A primeira parte diz de onde o valor veio.
export const LOCATION_KEY = "loc";
export const LOCATION_SOURCES: readonly unknown[] = [
  "body",
  "query",
  "path",
  "header",
  "cookie",
];
export const JSON_CONTENT_TYPE = "application/json";
