export const BR_TIME_ZONE = "America/Sao_Paulo";

// ui-registry: date-br v0.4.0
// Ano abaixo de 1000 é erro de digitação, e o format-br também recusa.
export const DAY_PATTERN = /^[1-9]\d{3}-\d{2}-\d{2}$/;
// Sem Z nem ±hh:mm, o navegador leria a hora no fuso da máquina.
export const INSTANT_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/;
export const DATE_TIME_PATTERN =
  /^(\d{4}-\d{2}-\d{2})T([01]\d|2[0-3]):([0-5]\d)$/;

// Fora daqui o ano deixa de ter quatro dígitos, e o texto não volta a ser dia.
export const MIN_TIMESTAMP = Date.parse("1000-01-01T00:00:00.000Z");
export const MAX_TIMESTAMP = Date.parse("9999-12-31T23:59:59.999Z");

export const DAY_MS = 86_400_000;
export const SECOND_MS = 1000;
export const MONTHS_PER_YEAR = 12;
export const YEAR_DIGITS = 4;
export const PART_DIGITS = 2;
export const MILLISECOND_DIGITS = 3;
// Meio-dia existe em todo fuso. A meia-noite some no dia em que o horário de verão começa.
export const NOON_HOUR = 12;

// Criar o formatador é a parte cara: numa tabela com muitas datas, a diferença aparece.
export const FORMATTERS = new Map<string, Intl.DateTimeFormat>();
