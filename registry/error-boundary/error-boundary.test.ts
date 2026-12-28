import { describe, expect, it } from "vitest";

import { isNextControlError } from "./error-boundary.util";

const withDigest = (digest: unknown) =>
  Object.assign(new Error("falha"), { digest });

describe("isNextControlError", () => {
  it.each([
    "NEXT_HTTP_ERROR_FALLBACK;404",
    "NEXT_REDIRECT;replace;/entrar;307;",
  ])("%s é controle do Next.js", (digest) => {
    expect(isNextControlError(withDigest(digest))).toBe(true);
  });

  it.each([
    ["erro comum", new Error("falha")],
    [
      "erro do servidor, com digest numérico em texto",
      withDigest("2847193605"),
    ],
    ["digest que não é texto", withDigest(404)],
    ["null", null],
    ["undefined", undefined],
    ["texto", "NEXT_REDIRECT"],
  ])("%s não é", (_case, error) => {
    expect(isNextControlError(error)).toBe(false);
  });
});
