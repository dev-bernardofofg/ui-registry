import { describe, expect, it } from "vitest";

import { fromCents, splitCents, sumCents, toCents } from "@/lib/money-br";

const SAMPLE_SIZE = 100_000;
const BIG_REAIS = 9_000_000_000;

describe("toCents", () => {
  it.each([
    [8.29, 829],
    [1.005, 101],
    [1.004, 100],
    [-1.005, -101],
    [0.1 + 0.2, 30],
    [4.35, 435],
    [1.15, 115],
    [0, 0],
    [-0, 0],
    [0.0000001, 0],
    [-0.001, 0],
    [1234567.89, 123456789],
  ])("%d reais dá %d centavos", (amount, expected) => {
    expect(toCents(amount)).toBe(expected);
  });

  it("vai e volta em 100 mil valores, positivos e negativos", () => {
    const wrong: number[] = [];
    for (let cents = 0; cents < SAMPLE_SIZE; cents++) {
      const text = `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;
      if (toCents(Number(text)) !== cents) wrong.push(cents);
      if (toCents(fromCents(cents)) !== cents) wrong.push(cents);
      if (cents > 0 && toCents(fromCents(-cents)) !== -cents) {
        wrong.push(-cents);
      }
      const big = BIG_REAIS * 100 + cents;
      if (toCents(fromCents(big)) !== big) wrong.push(big);
    }
    expect(wrong).toEqual([]);
  });

  it("arredonda meio centavo para cima em 100 mil valores", () => {
    const wrong: string[] = [];
    for (let cents = 0; cents < SAMPLE_SIZE; cents++) {
      const text = `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}5`;
      if (toCents(Number(text)) !== cents + 1) wrong.push(text);
    }
    expect(wrong).toEqual([]);
  });

  it.each([Number.NaN, Number.POSITIVE_INFINITY, 1e21])(
    "recusa %d",
    (amount) => {
      expect(() => toCents(amount)).toThrow(RangeError);
    },
  );
});

describe("fromCents e sumCents", () => {
  it("soma sem erro de ponto flutuante", () => {
    expect(sumCents([10, 20])).toBe(30);
    expect(fromCents(sumCents([toCents(0.1), toCents(0.2)]))).toBe(0.3);
    expect(sumCents([])).toBe(0);
    expect(sumCents([500, -200])).toBe(300);
  });

  it("recusa reais no lugar de centavos", () => {
    expect(() => fromCents(8.29)).toThrow("use toCents");
    expect(() => sumCents([100, 8.29])).toThrow(RangeError);
  });
});

describe("splitCents", () => {
  it.each([
    [10000, 3, [3334, 3333, 3333]],
    [-10000, 3, [-3334, -3333, -3333]],
    [2, 3, [1, 1, 0]],
    [-1, 3, [-1, 0, 0]],
    [0, 2, [0, 0]],
    [999, 1, [999]],
  ])("divide %d em %d", (total, parts, expected) => {
    expect(splitCents(total, parts)).toEqual(expected);
  });

  it("a soma das partes é o total em 100 mil divisões", () => {
    const wrong: string[] = [];
    for (let seed = 0; seed < SAMPLE_SIZE; seed++) {
      const total = (seed * 7919 - SAMPLE_SIZE * 4000) % 10_000_019;
      const parts = (seed % 24) + 1;
      const shares = splitCents(total, parts);
      const spread = Math.max(...shares) - Math.min(...shares);
      const isRight =
        shares.length === parts && sumCents(shares) === total && spread <= 1;
      if (!isRight) wrong.push(`${total}/${parts}`);
    }
    expect(wrong).toEqual([]);
  });

  it.each([0, -1, 2.5])("recusa %d partes", (parts) => {
    expect(() => splitCents(100, parts)).toThrow(RangeError);
  });
});
