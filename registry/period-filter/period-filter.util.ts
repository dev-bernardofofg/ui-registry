import { addDays, addMonths, isValidDay, toCalendarDate } from "@/lib/date-br";
import { formatDate } from "@/lib/format-br";

import type { IDayRange, IPeriodLimits } from "./period-filter.interface";

// ui-registry: period-filter v0.5.0
const toFirstDay = (day: string) => day.replace(/\d{2}$/, "01");

// Conta hoje: 7 dias é de hoje até 6 dias atrás. Recuar 7 daria 8 datas.
export const getLastDays =
  (count: number) =>
  (today: string): IDayRange => ({
    from: addDays(today, 1 - count),
    to: today,
  });

export const getYesterday = (today: string): IDayRange => {
  const yesterday = addDays(today, -1);
  return { from: yesterday, to: yesterday };
};

export const getMonthToDate = (today: string): IDayRange => ({
  from: toFirstDay(today),
  to: today,
});

export const getLastMonth = (today: string): IDayRange => {
  const firstDay = toFirstDay(today);
  return { from: addMonths(firstDay, -1), to: addDays(firstDay, -1) };
};

export const hasPeriod = ({ from, to }: IDayRange) =>
  isValidDay(from) && isValidDay(to);

export const isSamePeriod = (first: IDayRange, second: IDayRange) =>
  first.from === second.from && first.to === second.to;

// Os cliques podem vir em qualquer ordem: o menor dia é o início.
export function toPeriod(firstDay: string, secondDay: string): IDayRange {
  if (secondDay < firstDay) return { from: secondDay, to: firstDay };
  return { from: firstDay, to: secondDay };
}

export function toPeriodText(range: IDayRange) {
  if (!hasPeriod(range)) return "";
  const { from, to } = range;
  if (from === to) return formatDate(from);
  return `${formatDate(from)} a ${formatDate(to)}`;
}

export function isInsideLimits(
  { from, to }: IDayRange,
  { min, max }: IPeriodLimits,
) {
  if (min && from < min) return false;
  return !max || to <= max;
}

// Limite vindo de outro campo pode estar vazio.
export function toCalendarDay(day: string | undefined) {
  if (!day || !isValidDay(day)) return undefined;
  return toCalendarDate(day);
}
