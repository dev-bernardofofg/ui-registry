export const DISPOSITION_HEADER = "content-disposition";

// ui-registry: download-file v0.5.0
// Cada "nome=valor". O valor entre aspas entra inteiro: "; filename*=" dentro dele é só texto.
export const PARAMETER_PATTERN =
  /(?:^|;)\s*([\w-]+\*?)\s*=\s*("(?:\\.|[^"\\])*"|[^;]*)/g;
export const EXTENDED_NAME_KEY = "filename*";
export const PLAIN_NAME_KEY = "filename";
// UTF-8''relat%C3%B3rio.pdf
export const EXTENDED_VALUE_PATTERN = /^([\w-]+)'[^']*'(.+)$/;
export const QUOTES_PATTERN = /^"|"$/g;
export const ESCAPED_CHARACTER_PATTERN = /\\(.)/g;
export const PERCENT_BYTE_PATTERN = /%([\da-f]{2})/gi;
export const PATH_PATTERN = /^.*[\\/]/;
export const SPACES_PATTERN = /\s+/g;
// Controle e direção do texto: "nota<inverte>fdp.exe" apareceria como "notaexe.pdf".
export const HIDDEN_CHARACTERS_PATTERN =
  /[\p{Cc}\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu;
export const DOTS_ONLY_PATTERN = /^\.*$/;

export const HEX_RADIX = 16;
export const MAX_BYTE = 0xff;
export const UTF_8 = "utf-8";

// Safari e Firefox ainda leem a URL depois do clique: liberar na hora cancela o download.
export const REVOKE_DELAY_MS = 40_000;

export const EMPTY_FILE_MESSAGE =
  "O arquivo veio vazio. Tente de novo em instantes.";
export const NOT_A_FILE_MESSAGE =
  "O servidor mandou outra resposta no lugar do arquivo. Tente de novo.";
export const NOT_A_BLOB_MESSAGE =
  'A resposta não é um Blob. Com axios, passe responseType: "blob".';

export const HTML_TYPE = "text/html";
export const JSON_TYPE_PATTERN = /[/+]json\b/;
export const HTML_NAME_PATTERN = /\.x?html?$/i;
// Inclui .geojson.
export const JSON_NAME_PATTERN = /json$/i;
