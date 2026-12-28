import type { IDayFormValues } from "./date-br.demo.interface";

export const DAY_DEFAULTS: IDayFormValues = { day: "2026-01-31" };

// 22h em São Paulo, e já dia 11 em UTC.
export const LATE_INSTANT = "2026-03-11T01:00:00.000Z";
// O horário de verão começou à meia-noite: o dia teve 23 horas.
export const SHORT_DAY = "2018-11-04";
