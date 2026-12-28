import type { Locator, Page } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, findState, readOutput } from "../../scripts/e2e.util.ts";

const click = (demo: Locator, id: string, name = "Iniciar") =>
  findState(demo, id).getByRole("button", { name }).click();

const setTabHidden = (page: Page, isHidden: boolean) =>
  page.evaluate((hidden) => {
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: hidden ? "hidden" : "visible",
    });
    document.dispatchEvent(new Event("visibilitychange", { bubbles: true }));
  }, isHidden);

export const scenarios: IE2eScenario[] = [
  {
    name: "para no estado final",
    run: async ({ page, demo }) => {
      const id = "Até o estado final";
      // Sem o id, "Verificar de novo" não pode chamar a API.
      await click(demo, id, "Verificar de novo");
      await page.waitForTimeout(300);
      await expectEqual(() => readOutput(demo, id), {
        status: "idle",
        payment: "[undefined]",
        calls: 0,
        mostAtOnce: 0,
      });
      const done = { status: "done", payment: "paid", calls: 3, mostAtOnce: 1 };
      await click(demo, id);
      await expectEqual(() => readOutput(demo, id), done);
      await setTabHidden(page, true);
      await setTabHidden(page, false);
      await page.waitForTimeout(500);
      await expectEqual(() => readOutput(demo, id), done);
    },
  },
  {
    name: "falha isolada não para, e três seguidas param",
    run: async ({ page, demo }) => {
      const isolated = "Uma falha no meio não para";
      const repeated = "Três falhas seguidas param";
      await click(demo, isolated);
      await click(demo, repeated);
      await expectEqual(() => readOutput(demo, isolated), {
        status: "done",
        payment: "refused",
        calls: 5,
        mostAtOnce: 1,
      });
      const stopped = {
        status: "error",
        payment: "pending",
        calls: 4,
        mostAtOnce: 1,
      };
      await expectEqual(() => readOutput(demo, repeated), stopped);
      await page.waitForTimeout(500);
      await expectEqual(() => readOutput(demo, repeated), stopped);
      await click(demo, repeated, "Verificar de novo");
      await expectEqual(() => readOutput(demo, repeated), {
        status: "done",
        payment: "paid",
        calls: 5,
        mostAtOnce: 1,
      });
    },
  },
  {
    name: "para no tempo limite, e verificar de novo recomeça",
    run: async ({ page, demo }) => {
      const id = "Tempo limite";
      const readStatus = async () => (await readOutput(demo, id)).status;
      const readCalls = async () => (await readOutput(demo, id)).calls;
      await click(demo, id);
      await expectEqual(readStatus, "timeout");
      const calls = await readCalls();
      await page.waitForTimeout(600);
      await expectEqual(readCalls, calls);

      await click(demo, id, "Verificar de novo");
      await expectEqual(readStatus, "polling");
      await expectEqual(readCalls, calls + 2);
      await expectEqual(readStatus, "timeout");
    },
  },
  {
    name: "verificar de novo depois de falhar mostra que está consultando",
    run: async ({ demo }) => {
      const id = "Continua falhando";
      const readStatus = async () => (await readOutput(demo, id)).status;
      await click(demo, id);
      await expectEqual(readStatus, "polling");
      await expectEqual(readStatus, "error");
      await click(demo, id, "Verificar de novo");
      await expectEqual(readStatus, "polling");
      await expectEqual(readStatus, "error");
      await expectEqual(async () => (await readOutput(demo, id)).calls, 7);
    },
  },
  {
    name: "voltar para um pagamento com o tempo esgotado recomeça a contagem",
    run: async ({ demo }) => {
      const read = () => readOutput(demo, "Troca");
      const select = (name: string) =>
        demo.getByRole("button", { name: `Pagamento ${name}` }).click();
      await expectEqual(read, { payment: "A", status: "timeout" });
      await select("B");
      await expectEqual(read, { payment: "B", status: "polling" });
      await select("A");
      await expectEqual(read, { payment: "A", status: "polling" });
      await expectEqual(read, { payment: "A", status: "timeout" });
    },
  },
  {
    name: "resposta lenta não sobrepõe chamadas",
    run: async ({ demo }) => {
      const id = "Resposta mais lenta que o intervalo";
      await click(demo, id);
      await expectEqual(() => readOutput(demo, id), {
        status: "done",
        payment: "paid",
        calls: 3,
        mostAtOnce: 1,
      });
    },
  },
  {
    name: "aba escondida não consulta, e a volta depois do prazo ainda confere",
    width: 375,
    run: async ({ page, demo }) => {
      const id = "Pagou em outra aba";
      await click(demo, id);
      await expectEqual(
        async () => (await readOutput(demo, id)).payment,
        "pending",
      );
      await setTabHidden(page, true);
      await page.waitForTimeout(1300);
      await expectEqual(async () => (await readOutput(demo, id)).calls, 1);
      await setTabHidden(page, false);
      await expectEqual(() => readOutput(demo, id), {
        status: "done",
        payment: "paid",
        calls: 2,
        mostAtOnce: 1,
      });
    },
  },
];
