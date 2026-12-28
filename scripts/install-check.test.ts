import { readFile, rm } from "node:fs/promises";
import { expect, it } from "vitest";

import { saveFailure } from "./install-check.util.ts";

it("nome com barra vira arquivo na pasta dos logs, com o motivo", async () => {
  const message = await saveFailure("teste em /painel (next)", "sem login");
  const [, logPath = ""] = message.split("saída inteira: ");
  expect(message).toContain("teste em /painel (next): sem login");
  expect(await readFile(logPath, "utf8")).toBe("sem login");
  await rm(logPath);
});
