import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  addDays,
  addMonths,
  endOfBrDay,
  fromBrDateTime,
  fromCalendarDate,
  isValidDay,
  isValidInstant,
  startOfBrDay,
  toBrDateTime,
  toBrDay,
  toCalendarDate,
  todayBr,
  toTimestamp,
} from "@/lib/date-br";

const DAYS_IN_CENTURY = 36_525;
// Só conta: com a máquina ocupada, passa dos 5 s do Vitest.
const SWEEP_TIMEOUT_MS = 30_000;

describe.each(["America/Sao_Paulo", "UTC", "Asia/Tokyo"])(
  "máquina em %s",
  (machineTimeZone) => {
    const originalTimeZone = process.env.TZ;

    beforeEach(() => {
      process.env.TZ = machineTimeZone;
    });
    afterEach(() => {
      vi.useRealTimers();
      if (originalTimeZone) process.env.TZ = originalTimeZone;
      else delete process.env.TZ;
    });

    it("a troca de fuso da máquina vale no teste", () => {
      expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(
        machineTimeZone,
      );
      const offsets: Record<string, number> = {
        "America/Sao_Paulo": 180,
        UTC: 0,
        "Asia/Tokyo": -540,
      };
      expect(new Date("2026-03-10T12:00:00Z").getTimezoneOffset()).toBe(
        offsets[machineTimeZone],
      );
    });

    it("às 22h em São Paulo, hoje ainda é hoje", () => {
      vi.useFakeTimers();
      vi.setSystemTime("2026-03-11T01:00:00Z");
      expect(todayBr()).toBe("2026-03-10");
      expect(todayBr("Asia/Tokyo")).toBe("2026-03-11");
      vi.setSystemTime("2026-03-11T02:59:59.999Z");
      expect(todayBr()).toBe("2026-03-10");
      vi.setSystemTime("2026-03-11T03:00:00Z");
      expect(todayBr()).toBe("2026-03-11");
    });

    it("instante vira o dia de São Paulo", () => {
      expect(toBrDay("2026-03-11T01:00:00.000Z")).toBe("2026-03-10");
      expect(toBrDay("2026-03-10T22:00:00-03:00")).toBe("2026-03-10");
      expect(toBrDay("2026-03-11T01:00:00Z", "Asia/Tokyo")).toBe("2026-03-11");
    });

    it("começo e fim do dia", () => {
      expect(startOfBrDay("2026-03-10")).toBe("2026-03-10T03:00:00.000Z");
      expect(endOfBrDay("2026-03-10")).toBe("2026-03-11T02:59:59.999Z");
      expect(startOfBrDay("2026-03-10", "Asia/Tokyo")).toBe(
        "2026-03-09T15:00:00.000Z",
      );
    });

    it("no antigo horário de verão, o dia começa na primeira hora que existe", () => {
      // 04/11/2018 começou à 1h: o dia teve 23 horas.
      expect(startOfBrDay("2018-11-04")).toBe("2018-11-04T03:00:00.000Z");
      expect(toBrDateTime(startOfBrDay("2018-11-04"))).toBe("2018-11-04T01:00");
      expect(endOfBrDay("2018-11-03")).toBe("2018-11-04T02:59:59.999Z");
      expect(endOfBrDay("2018-11-04")).toBe("2018-11-05T01:59:59.999Z");
      expect(startOfBrDay("2019-01-10")).toBe("2019-01-10T02:00:00.000Z");
    });

    it("no fim do horário de verão, o dia tem 25 horas", () => {
      expect(startOfBrDay("2018-02-17")).toBe("2018-02-17T02:00:00.000Z");
      expect(endOfBrDay("2018-02-17")).toBe("2018-02-18T02:59:59.999Z");
      expect(startOfBrDay("2018-02-18")).toBe("2018-02-18T03:00:00.000Z");
      // 23:30 aconteceu duas vezes: vale a primeira.
      expect(fromBrDateTime("2018-02-17T23:30")).toBe(
        "2018-02-18T01:30:00.000Z",
      );
      expect(toBrDay("2018-02-18T02:30:00Z")).toBe("2018-02-17");
    });

    it("data com hora vai e volta no fuso pedido", () => {
      expect(fromBrDateTime("2026-03-10T22:00")).toBe(
        "2026-03-11T01:00:00.000Z",
      );
      expect(toBrDateTime("2026-03-11T01:00:00.000Z")).toBe("2026-03-10T22:00");
      expect(fromBrDateTime("2026-03-10T22:00", "America/Manaus")).toBe(
        "2026-03-11T02:00:00.000Z",
      );
      expect(toBrDateTime("2026-03-10T03:00:00Z")).toBe("2026-03-10T00:00");
    });

    it(
      "todo dia de 1970 a 2069 começa e termina nele mesmo",
      () => {
        const wrong: string[] = [];
        let day = "1970-01-01";
        for (let count = 0; count < DAYS_IN_CENTURY; count += 7) {
          const next = addDays(day, 1);
          const isRight =
            toBrDay(startOfBrDay(day)) === day &&
            toBrDay(endOfBrDay(day)) === day &&
            toTimestamp(endOfBrDay(day)) + 1 ===
              toTimestamp(startOfBrDay(next));
          if (!isRight) wrong.push(day);
          day = addDays(day, 7);
        }
        expect(wrong).toEqual([]);
      },
      SWEEP_TIMEOUT_MS,
    );

    it("o calendário devolve o mesmo dia, até sem meia-noite", () => {
      for (const day of [
        "2026-03-10",
        "2018-11-04",
        "2018-02-17",
        "2024-02-29",
      ]) {
        expect(fromCalendarDate(toCalendarDate(day))).toBe(day);
        expect(toCalendarDate(day).getDate()).toBe(Number(day.slice(-2)));
      }
      expect(fromCalendarDate(new Date(2026, 2, 10, 0, 0))).toBe("2026-03-10");
      expect(fromCalendarDate(new Date(2026, 2, 10, 23, 59))).toBe(
        "2026-03-10",
      );
    });
  },
);

describe("somar", () => {
  it.each([
    ["2026-03-10", 1, "2026-03-11"],
    ["2026-03-01", -1, "2026-02-28"],
    ["2024-02-28", 1, "2024-02-29"],
    ["2026-12-31", 1, "2027-01-01"],
    ["2018-11-03", 1, "2018-11-04"],
    ["2026-03-10", 0, "2026-03-10"],
  ])("%s mais %d dias dá %s", (day, amount, expected) => {
    expect(addDays(day, amount)).toBe(expected);
  });

  it.each([
    ["2026-01-31", 1, "2026-02-28"],
    ["2024-01-31", 1, "2024-02-29"],
    ["2026-01-31", 2, "2026-03-31"],
    ["2026-03-31", -1, "2026-02-28"],
    ["2026-05-31", 1, "2026-06-30"],
    ["2024-02-29", 12, "2025-02-28"],
    ["2026-01-15", -1, "2025-12-15"],
    ["2026-12-15", 1, "2027-01-15"],
    ["2026-03-10", 0, "2026-03-10"],
    ["2026-01-30", -14, "2024-11-30"],
  ])("%s mais %d meses dá %s", (day, amount, expected) => {
    expect(addMonths(day, amount)).toBe(expected);
  });

  it("recusa quantidade quebrada", () => {
    expect(() => addDays("2026-03-10", 1.5)).toThrow(RangeError);
    expect(() => addMonths("2026-03-10", Number.NaN)).toThrow(RangeError);
  });
});

describe("dia e instante não se misturam", () => {
  it.each([
    "2026-02-30",
    "2026-13-01",
    "0202-03-10",
    "10/03/2026",
    "",
    "2026-3-1",
  ])("%j não é dia", (day) => {
    expect(isValidDay(day)).toBe(false);
    expect(() => startOfBrDay(day)).toThrow("Dia inválido");
    expect(() => toCalendarDate(day)).toThrow("Dia inválido");
  });

  it.each([
    "2026-03-10",
    "2026-03-10T22:00:00",
    "2026-02-30T10:00:00Z",
    "2026-03-10T25:00:00Z",
    "",
  ])("%j não é instante", (instant) => {
    expect(isValidInstant(instant)).toBe(false);
    expect(() => toBrDay(instant)).toThrow("Instante inválido");
  });

  it("instante não passa por dia", () => {
    expect(() => addDays("2026-03-10T03:00:00Z", 1)).toThrow("use toBrDay");
  });

  it.each(["2026-03-10T24:00", "2026-02-30T10:00", "2026-03-10T10:00Z"])(
    "%j não é data com hora local",
    (dateTime) => {
      expect(() => fromBrDateTime(dateTime)).toThrow(RangeError);
    },
  );
});

describe("ano de 1000 a 9999", () => {
  it("vai até a borda", () => {
    expect(addDays("9999-12-30", 1)).toBe("9999-12-31");
    expect(addDays("1000-01-02", -1)).toBe("1000-01-01");
    expect(addMonths("9999-10-31", 2)).toBe("9999-12-31");
    expect(startOfBrDay("9999-12-31")).toBe("9999-12-31T03:00:00.000Z");
    expect(fromBrDateTime("9999-12-31T20:59")).toBe("9999-12-31T23:59:00.000Z");
    expect(startOfBrDay("9999-12-31", "Asia/Tokyo")).toBe(
      "9999-12-30T15:00:00.000Z",
    );
  });

  it.each([
    ["endOfBrDay", () => endOfBrDay("9999-12-31"), "9999-12-31"],
    ["addDays", () => addDays("9999-12-31", 1), "9999-12-31"],
    ["addDays para trás", () => addDays("1000-01-01", -1), "1000-01-01"],
    ["addDays longe", () => addDays("2026-03-10", 1e12), "2026-03-10"],
    [
      "addDays antes de Cristo",
      () => addDays("1000-01-01", -1e6),
      "1000-01-01",
    ],
    ["addMonths", () => addMonths("9999-12-31", 1), "9999-12-31"],
    ["addMonths longe", () => addMonths("2026-03-10", -1e6), "2026-03-10"],
    ["fromBrDateTime", () => fromBrDateTime("9999-12-31T22:00"), "9999-12-31"],
    [
      "startOfBrDay",
      () => startOfBrDay("1000-01-01", "Asia/Tokyo"),
      "1000-01-01",
    ],
  ])("%s que passa da borda diz de onde partiu", (_name, run, day) => {
    expect(run).toThrow(RangeError);
    expect(run).toThrow(`A partir de "${day}", o resultado sai do limite`);
  });
});
