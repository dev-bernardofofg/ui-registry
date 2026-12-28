import type { Page } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, readOutput } from "../../scripts/e2e.util.ts";

const KEY = "ui-registry:demo:list-preferences";
const FALLBACK = { density: "comfortable", pageSize: 10 };

const store = (page: Page, text: string) =>
  page.evaluate(
    ([key = "", value = ""]) => localStorage.setItem(key, value),
    [KEY, text],
  );

export const scenarios: IE2eScenario[] = [
  {
    name: "a escolha continua depois de recarregar, e voltar ao padrão apaga",
    run: async ({ page, demo }) => {
      await demo.getByRole("button", { name: "Lista compacta" }).click();
      await demo.getByRole("button", { name: "Mais 10 por página" }).click();
      const saved = { density: "compact", pageSize: 20 };
      await expectEqual(() => readOutput(demo), saved);
      await expectEqual(() => readOutput(demo, "Leitura"), 20);
      await page.reload();
      await expectEqual(() => readOutput(demo), saved);
      await demo.getByRole("button", { name: "Voltar ao padrão" }).click();
      await expectEqual(() => readOutput(demo), FALLBACK);
      await expectEqual(
        () => page.evaluate((key) => localStorage.getItem(key), KEY),
        null,
      );
    },
  },
  {
    name: "JSON corrompido não derruba a tela, e versão antiga é convertida",
    run: async ({ page, demo }) => {
      await store(page, '{"version":2,"value":{"den');
      await page.reload();
      await expectEqual(() => readOutput(demo), FALLBACK);
      await store(page, '{"version":1,"value":"compact"}');
      await page.reload();
      await expectEqual(() => readOutput(demo), {
        density: "compact",
        pageSize: 20,
      });
    },
  },
  {
    name: "cota cheia: a tela muda mesmo assim e avisa",
    run: async ({ page, demo }) => {
      await page.evaluate(() => {
        Storage.prototype.setItem = () => {
          throw new DOMException("cheio", "QuotaExceededError");
        };
      });
      await demo.getByRole("button", { name: "Lista compacta" }).click();
      await expectEqual(() => readOutput(demo), {
        density: "compact",
        pageSize: 10,
      });
      await expectEqual(
        () =>
          demo
            .getByRole("status")
            .filter({ hasText: "não deixou guardar" })
            .count(),
        1,
      );
    },
  },
  {
    name: "armazenamento bloqueado não derruba a tela",
    run: async ({ page, demo }) => {
      await page.addInitScript(() => {
        Object.defineProperty(window, "localStorage", {
          get: () => {
            throw new DOMException("bloqueado", "SecurityError");
          },
        });
      });
      await page.reload();
      await expectEqual(() => readOutput(demo), FALLBACK);
      await demo.getByRole("button", { name: "Mais 10 por página" }).click();
      await expectEqual(() => readOutput(demo, "Leitura"), 20);
    },
  },
  {
    name: "outra aba muda o valor desta",
    run: async ({ page, demo }) => {
      await expectEqual(() => readOutput(demo), FALLBACK);
      const otherTab = await page.context().newPage();
      await otherTab.goto(page.url());
      await store(
        otherTab,
        '{"version":2,"value":{"density":"compact","pageSize":70}}',
      );
      await expectEqual(() => readOutput(demo, "Leitura"), 70);
      await otherTab.evaluate(() => localStorage.clear());
      await expectEqual(() => readOutput(demo), FALLBACK);
      await otherTab.close();
    },
  },
];
