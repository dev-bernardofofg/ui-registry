import type { Page } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, readOutput } from "../../scripts/e2e.util.ts";

const KEY = "ui-registry:demo:order-view";
const DEFAULTS = {
  density: "comfortable",
  pageSize: 10,
  hiddenColumns: ["phone"],
};

const store = (page: Page, text: string) =>
  page.evaluate(
    ([key = "", value = ""]) => localStorage.setItem(key, value),
    [KEY, text],
  );

export const scenarios: IE2eScenario[] = [
  {
    name: "a escolha continua depois de recarregar, e voltar ao padrão também",
    run: async ({ page, demo }) => {
      await expectEqual(() => readOutput(demo), DEFAULTS);
      await demo.getByRole("button", { name: "Lista compacta" }).click();
      await demo.getByRole("button", { name: "Esconder cidade" }).click();
      await demo.getByRole("button", { name: "Mais 10 por página" }).click();
      const saved = {
        density: "compact",
        pageSize: 20,
        hiddenColumns: ["phone", "city"],
      };
      await expectEqual(() => readOutput(demo), saved);
      await page.reload();
      await expectEqual(() => readOutput(demo), saved);
      await expectEqual(() => readOutput(demo, "Itens por página"), 20);
      await demo.getByRole("button", { name: "Voltar ao padrão" }).click();
      await page.reload();
      await expectEqual(() => readOutput(demo), DEFAULTS);
    },
  },
  {
    name: "versão antiga é convertida, e o campo novo nasce com o padrão",
    run: async ({ page, demo }) => {
      await store(
        page,
        '{"version":1,"value":{"isCompact":true,"pageSize":50}}',
      );
      await page.reload();
      await expectEqual(() => readOutput(demo), {
        density: "compact",
        pageSize: 50,
        hiddenColumns: ["phone"],
      });
    },
  },
  {
    name: "campo inválido ou novo não apaga os outros, e JSON cortado não derruba a tela",
    run: async ({ page, demo }) => {
      await store(page, '{"version":2,"value":{"density":"x","pageSize":50}}');
      await page.reload();
      await expectEqual(() => readOutput(demo), { ...DEFAULTS, pageSize: 50 });
      await store(page, '{"version":2,"value":{"den');
      await page.reload();
      await expectEqual(() => readOutput(demo), DEFAULTS);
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
      await demo.getByRole("button", { name: "Mais 10 por página" }).click();
      await expectEqual(() => readOutput(demo, "Itens por página"), 20);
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
      await expectEqual(() => readOutput(demo), DEFAULTS);
      await demo.getByRole("button", { name: "Mais 10 por página" }).click();
      await expectEqual(() => readOutput(demo, "Itens por página"), 20);
    },
  },
  {
    name: "outra aba muda o valor desta",
    run: async ({ page, demo }) => {
      await expectEqual(() => readOutput(demo), DEFAULTS);
      const otherTab = await page.context().newPage();
      await otherTab.goto(page.url());
      await store(otherTab, '{"version":2,"value":{"pageSize":70}}');
      await expectEqual(() => readOutput(demo, "Itens por página"), 70);
      await otherTab.close();
    },
  },
];
