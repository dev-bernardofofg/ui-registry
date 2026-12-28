import type { Locator, Page } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import {
  expectEqual,
  findState,
  isFocused,
  readOutput,
} from "../../scripts/e2e.util.ts";

const ERROR_TEXT = "Nenhum lançamento neste período.";

async function readDownload(page: Page, button: Locator) {
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    button.click(),
  ]);
  const failure = await download.failure();
  return { name: download.suggestedFilename(), failure };
}

export const scenarios: IE2eScenario[] = [
  {
    name: "usa o nome com acento, e o reserva quando não há nome",
    run: async ({ page, demo }) => {
      const extract = demo.getByRole("button", { name: "Baixar extrato" });
      await expectEqual(() => readDownload(page, extract), {
        name: "extrato de março.csv",
        failure: null,
      });
      const sheet = demo.getByRole("button", { name: "Baixar planilha" });
      await expectEqual(() => readDownload(page, sheet), {
        name: "planilha.csv",
        failure: null,
      });
    },
  },
  {
    name: "clique duplo baixa uma vez, e o botão mantém o foco",
    run: async ({ page, demo }) => {
      const files: string[] = [];
      page.on("download", (file) => files.push(file.suggestedFilename()));
      const button = demo.getByRole("button", { name: "Baixar planilha" });
      await button.dblclick();
      await expectEqual(() => button.getAttribute("aria-disabled"), "true");
      await expectEqual(() => button.getAttribute("aria-disabled"), "false");
      await expectEqual(async () => files, ["planilha.csv"]);
      await expectEqual(() => readOutput(demo, "Chamadas: Baixar planilha"), 1);
      await expectEqual(() => isFocused(button), true);
    },
  },
  {
    name: "erro em JSON aparece na tela e não vira arquivo",
    width: 375,
    run: async ({ page, demo }) => {
      const files: string[] = [];
      page.on("download", (file) => files.push(file.suggestedFilename()));
      const readError = async (title: string) => {
        const state = findState(demo, title);
        await state.getByRole("button").click();
        await expectEqual(
          () => state.getByRole("alert").textContent(),
          ERROR_TEXT,
        );
      };
      await readError("Erro em JSON, com fetch");
      await readError("Erro em JSON dentro do blob do axios");
      await checkView({ page, demo });
      await expectEqual(async () => files, []);
    },
  },
];
