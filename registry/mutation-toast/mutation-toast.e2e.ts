import type { Page } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import { expectEqual, readOutput } from "../../scripts/e2e.util.ts";

// O toast fica no fim da página, fora da demo.
const readToasts = (page: Page) =>
  page.locator("[data-sonner-toast]").allInnerTexts();

export const scenarios: IE2eScenario[] = [
  {
    name: "sucesso avisa uma vez e busca a lista de novo",
    run: async ({ page, demo }) => {
      await expectEqual(() => readOutput(demo, "Buscas da lista"), 1);
      await demo.getByRole("button", { name: "Salvar cliente" }).click();
      await expectEqual(() => readToasts(page), ["Cliente salvo"]);
      await expectEqual(() => readOutput(demo, "Buscas da lista"), 2);
    },
  },
  {
    name: "um erro gera um aviso só, mesmo com onError na mutation",
    width: 375,
    run: async ({ page, demo }) => {
      await demo.getByRole("button", { name: "Salvar com erro" }).click();
      await expectEqual(() => readOutput(demo, "onError da mutation"), 1);
      await expectEqual(
        () => readToasts(page),
        ["Não foi possível salvar o cliente"],
      );
      await checkView({ page, demo });
    },
  },
  {
    name: "errorMessage: false deixa o erro só na tela",
    width: 375,
    run: async ({ page, demo }) => {
      await demo.getByRole("button", { name: "Salvar no formulário" }).click();
      await demo.getByRole("alert").filter({ hasText: "em uso" }).waitFor();
      await expectEqual(() => readToasts(page), []);
    },
  },
];
