export const DATE_TIME_MASK = "00/00/0000 00:00";
export const BR_DATE_TIME_PATTERN =
  /^(\d{2}\/\d{2}\/\d{4}) ([01]\d|2[0-3]):([0-5]\d)$/;
// "10/03/2026 ", com o espaço: a hora vem depois.
export const DATE_PART_LENGTH = 11;
// Um dia antes da borda: em UTC, a hora pode cair no ano vizinho, que não tem quatro dígitos.
export const FIRST_DAY = "1000-01-02";
export const LAST_DAY = "9999-12-30";

// ui-registry: form-datetime-field v0.3.0
