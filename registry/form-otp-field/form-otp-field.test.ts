import { describe, expect, it } from "vitest";

import { isNewCode, toCode } from "@/components/form/form-otp-field.util";

describe("toCode", () => {
  it.each([
    ["123 456", "123456"],
    ["123-456", "123456"],
    ["Seu código: 012345.", "012345"],
    ["abc", ""],
    ["", ""],
  ])("%j vira %j", (text, expected) => {
    expect(toCode(text)).toBe(expected);
  });
});

describe("isNewCode", () => {
  it.each([
    ["12345", "123456", true],
    ["", "123456", true],
    ["111111", "987654", true],
    ["111111", "111171", false],
    ["111111", "111111", false],
    ["123456", "12345", false],
  ])("de %j para %j: %j", (code, nextCode, expected) => {
    expect(isNewCode({ code, nextCode, length: 6 })).toBe(expected);
  });
});
