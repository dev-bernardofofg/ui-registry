import { describe, expect, it } from "vitest";

import {
  isEmptyList,
  toDefaultErrorMessage,
} from "@/components/query/query-state.util";

describe("isEmptyList", () => {
  it.each([
    [[], true],
    [[0], false],
    [undefined, false],
    [null, false],
    [{ items: [] }, false],
    ["", false],
  ])("%j", (data, expected) => {
    expect(isEmptyList(data)).toBe(expected);
  });
});

it("texto padrão não depende do erro", () => {
  expect(toDefaultErrorMessage()).toBe("Tente de novo em instantes.");
});
