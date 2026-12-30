import type {
  IDayRange,
  IPeriodChoice,
  IPeriodPreset,
} from "./period-filter.interface";
import {
  getLastDays,
  getLastMonth,
  getMonthToDate,
  getYesterday,
} from "./period-filter.util";

// ui-registry: period-filter v0.6.1
const WEEK_DAYS = 7;
const MONTH_DAYS = 30;

export const EMPTY_CHOICE: IPeriodChoice = { day: "", context: "" };
export const EMPTY_PERIOD: IDayRange = { from: "", to: "" };

export const PERIOD_PRESETS: IPeriodPreset[] = [
  { label: "Hoje", getRange: getLastDays(1) },
  { label: "Ontem", getRange: getYesterday },
  { label: "Últimos 7 dias", getRange: getLastDays(WEEK_DAYS) },
  { label: "Últimos 30 dias", getRange: getLastDays(MONTH_DAYS) },
  { label: "Este mês até hoje", getRange: getMonthToDate },
  { label: "Mês passado", getRange: getLastMonth },
];
