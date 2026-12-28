import { describe, expect, it } from "vitest";

import { PERIOD_PRESETS } from "@/components/period-filter/period-filter.constant";
import {
  hasPeriod,
  isInsideLimits,
  toCalendarDay,
  toPeriod,
  toPeriodText,
} from "@/components/period-filter/period-filter.util";
import { addDays } from "@/lib/date-br";

const readPreset = (label: string, today: string) =>
  PERIOD_PRESETS.find((preset) => preset.label === label)?.getRange(today);

function countDays(from: string, to: string) {
  let count = 1;
  for (let day = from; day < to; day = addDays(day, 1)) count++;
  return count;
}

describe("atalhos", () => {
  it.each([
    ["Hoje", "2026-03-10", "2026-03-10", 1],
    ["Ontem", "2026-03-09", "2026-03-09", 1],
    ["Últimos 7 dias", "2026-03-04", "2026-03-10", 7],
    ["Últimos 30 dias", "2026-02-09", "2026-03-10", 30],
    ["Este mês até hoje", "2026-03-01", "2026-03-10", 10],
    ["Mês passado", "2026-02-01", "2026-02-28", 28],
  ])("%s, em 10/03, vai de %s a %s: %d datas", (label, from, to, count) => {
    expect(readPreset(label, "2026-03-10")).toEqual({ from, to });
    expect(countDays(from, to)).toBe(count);
  });

  it("mês passado, no dia 31 e em janeiro", () => {
    expect(readPreset("Mês passado", "2026-03-31")).toEqual({
      from: "2026-02-01",
      to: "2026-02-28",
    });
    expect(readPreset("Mês passado", "2026-01-15")).toEqual({
      from: "2025-12-01",
      to: "2025-12-31",
    });
  });
});

describe("período", () => {
  it("fica em ordem, venha como vier", () => {
    const expected = { from: "2026-03-05", to: "2026-03-10" };
    expect(toPeriod("2026-03-05", "2026-03-10")).toEqual(expected);
    expect(toPeriod("2026-03-10", "2026-03-05")).toEqual(expected);
  });

  it.each([
    [{ from: "2026-03-05", to: "2026-03-10" }, "05/03/2026 a 10/03/2026"],
    [{ from: "2026-03-05", to: "2026-03-05" }, "05/03/2026"],
    [{ from: "", to: "" }, ""],
    [{ from: "2026-03-05", to: "" }, ""],
    [{ from: "abc", to: "2026-03-05" }, ""],
  ])("%j aparece como %j", (range, expected) => {
    expect(toPeriodText(range)).toBe(expected);
    expect(hasPeriod(range)).toBe(expected !== "");
  });

  it("respeita os limites", () => {
    const range = { from: "2026-03-05", to: "2026-03-10" };
    expect(isInsideLimits(range, {})).toBe(true);
    expect(
      isInsideLimits(range, { min: "2026-03-05", max: "2026-03-10" }),
    ).toBe(true);
    expect(isInsideLimits(range, { min: "2026-03-06" })).toBe(false);
    expect(isInsideLimits(range, { max: "2026-03-09" })).toBe(false);
    expect(toCalendarDay("")).toBeUndefined();
    expect(toCalendarDay("2026-03-05")?.getDate()).toBe(5);
  });
});
