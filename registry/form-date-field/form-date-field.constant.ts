// Posição de um dígito no desenho da máscara.
export const DIGIT_SLOT = "0";
export const DATE_MASK = "00/00/0000";
export const NON_DIGIT_PATTERN = /\D/g;

// ui-registry: form-date-field v0.5.0
export const BR_DATE_PATTERN = /^(\d{2})\/(\d{2})\/(\d{4})$/;
// Começo do texto: o que vem depois, como a hora, fica.
export const ISO_DATE_START_PATTERN = /^\D*(\d{4})-(\d{2})-(\d{2})(?!\d)/;
export const SHORT_DATE_START_PATTERN =
  /^\D*(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})(?!\d)/;
export const FULL_DATE_START_PATTERN = /^\d{2}\/\d{2}\/\d{4}/;
// 20260310. O mês até 12 separa de 10032026: só um ano antes de 1300 cairia nos dois.
export const COMPACT_DATE_PATTERN = /^\s*(\d{4})(0\d|1[0-2])(\d{2})\s*$/;
// Depois da data: nada com número, ou uma hora sem fuso, AM nem PM.
export const LOCAL_REST_PATTERN =
  /^(?:\D*|(?:T|,?\s+(?:(?:às|-)\s+)?)[\d:h\s]*)$/;
// "1/": a pessoa pulou o zero e digitou o separador.
export const SHORT_PART_PATTERN = /(^|[/\s:])(\d)[/.\-:]$/;

export const TYPED_INPUT_TYPE = "insertText";
export const PART_DIGITS = 2;
