import { describe, expect, it } from "vitest";

import { BAD_HINT, GOOD_HINT } from "./stat-card.constant";
import { isStatNumber, toTrendView } from "./stat-card.util";

describe("isStatNumber", () => {
  it("zero e negativo são dado", () => {
    expect([0, -5, 1.5].every(isStatNumber)).toBe(true);
  });

  it("null, undefined, NaN e Infinity não são", () => {
    const values = [null, undefined, Number.NaN, Number.POSITIVE_INFINITY];
    expect(values.some(isStatNumber)).toBe(false);
  });
});

describe("toTrendView", () => {
  it.each([
    [12.5, true, "up", "Subiu 12,5%", GOOD_HINT],
    [12.5, false, "up", "Subiu 12,5%", BAD_HINT],
    [-3, true, "down", "Caiu 3%", BAD_HINT],
    [-3.26, false, "down", "Caiu 3,3%", GOOD_HINT],
    [1234.56, true, "up", "Subiu 1.234,6%", GOOD_HINT],
  ])("%s, subir é bom: %s", (change, isIncreaseGood, direction, text, hint) => {
    expect(toTrendView({ change, isIncreaseGood })).toEqual({
      direction,
      text,
      hint,
      isBad: hint === BAD_HINT,
    });
  });

  it.each([0, 0.04, -0.04, -0])("%s é sem variação", (change) => {
    const { text, isBad } = toTrendView({ change, isIncreaseGood: false });
    expect([text, isBad]).toEqual(["Sem variação", false]);
  });

  it.each([null, undefined, Number.NaN, Number.NEGATIVE_INFINITY])(
    "%s é sem comparação",
    (change) => {
      const { text } = toTrendView({ change, isIncreaseGood: true });
      expect(text).toBe("Sem comparação");
    },
  );
});
