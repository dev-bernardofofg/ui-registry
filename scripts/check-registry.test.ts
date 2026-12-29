import { expect, it } from "vitest";

import { findUpgradeErrors } from "./check-registry.util.ts";

it("trocar a versão no README inteiro leva junto o título de quem vem da anterior", () => {
  const readme = "Use ui-registry#v0.6.0.\n\n**Vindo da v0.5.0:**\n";
  expect(findUpgradeErrors(readme, "v0.6.0")).toEqual([]);
  const replaced = readme.replace("v0.5.0", "v0.6.0");
  expect(findUpgradeErrors(replaced, "v0.6.0")).toEqual([
    'README.md: "Vindo da v0.6.0" é a tag nova. O título leva a tag de onde a pessoa vem.',
  ]);
});
