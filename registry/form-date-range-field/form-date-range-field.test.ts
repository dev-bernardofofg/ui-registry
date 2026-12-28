import { describe, expect, it } from "vitest";
import { z } from "zod";

import { readRangeMessage } from "@/components/form/form-date-range-field.util";
import { addDays, isValidDay } from "@/lib/date-br";

import { staySchema } from "./form-date-range-field.demo.schema";

describe("readRangeMessage", () => {
  const from = { type: "custom", message: "Escolha o período" };
  const to = { type: "custom", message: "Escolha o fim" };

  it("acha a mensagem no período, no início ou no fim", () => {
    expect(readRangeMessage(undefined)).toBeUndefined();
    expect(readRangeMessage({ type: "custom", message: "Até 31 dias" })).toBe(
      "Até 31 dias",
    );
    expect(readRangeMessage({ from, to })).toBe("Escolha o período");
    expect(readRangeMessage({ to })).toBe("Escolha o fim");
  });
});

describe("schema do docs", () => {
  const readIssues = (from: string, to: string) =>
    staySchema
      .safeParse({ stay: { from, to } })
      .error?.issues.map(({ path, message }) => [path.join("."), message]);

  it.each([
    ["", ""],
    ["2026-03-20", "2026-03-10"],
    ["2026-03-01", ""],
    ["", "2026-03-10"],
    ["2026-02-30", "2026-03-10"],
  ])("recusa de %j a %j, com o erro no período", (from, to) => {
    expect(readIssues(from, to)).toEqual([["stay", "Escolha o período"]]);
  });

  it("limita o tamanho contando os dois dias da ponta", () => {
    expect(readIssues("2026-03-01", "2026-03-10")).toBeUndefined();
    expect(readIssues("2026-03-01", "2026-03-11")).toEqual([
      ["stay", "Escolha até 10 dias"],
    ]);
  });

  it("opcional aceita os dois vazios, e não um só nem invertido", () => {
    const optional = z
      .object({ from: z.string(), to: z.string() })
      .refine(
        ({ from, to }) =>
          (!from && !to) || (isValidDay(from) && isValidDay(to) && from <= to),
        { error: "Escolha o período", abort: true },
      )
      .refine(
        ({ from, to }) => !from || to < addDays(from, 31),
        "Escolha até 31 dias",
      );
    const isAccepted = (from: string, to: string) =>
      optional.safeParse({ from, to }).success;
    expect(isAccepted("", "")).toBe(true);
    expect(isAccepted("2026-03-01", "2026-03-31")).toBe(true);
    expect(isAccepted("2026-03-01", "2026-04-01")).toBe(false);
    expect(isAccepted("2026-03-01", "")).toBe(false);
    expect(isAccepted("", "2026-03-10")).toBe(false);
    expect(isAccepted("2026-03-20", "2026-03-10")).toBe(false);
  });
});
