import type { Locator, Page } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, findState, readOutput } from "../../scripts/e2e.util.ts";

const FIVE_MINUTES = "Cinco minutos, pela hora do servidor";
const INTERACTIVE = "Interativo: 12 segundos e um aviso só ao expirar";

const SESSION = "Interativo: prazo que muda no meio";

async function readSeconds(demo: Locator, state = FIVE_MINUTES) {
  const text = await findState(demo, state).getByRole("timer").textContent();
  const [minutes = 0, seconds = 0] = (text || "").split(":").map(Number);
  return minutes * 60 + seconds;
}

// Relógio falso, parado, com a máquina três anos atrasada.
async function openWithStoppedClock(page: Page, demo: Locator) {
  await page.clock.install({ time: "2023-01-01T00:00:00Z" });
  await page.reload();
  await demo.waitFor();
  await page.clock.pauseAt("2023-01-01T00:00:30Z");
}

const returnToTab = (page: Page) =>
  page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));

export const scenarios: IE2eScenario[] = [
  {
    name: "a máquina com relógio errado mostra o tempo do servidor",
    run: async ({ page, demo }) => {
      await openWithStoppedClock(page, demo);
      const remaining = await readSeconds(demo);
      // Abriu há no máximo 30 segundos.
      await expectEqual(async () => remaining >= 270 && remaining <= 300, true);
    },
  },
  {
    name: "dorme quatro minutos e volta certo",
    run: async ({ page, demo }) => {
      await openWithStoppedClock(page, demo);
      const before = await readSeconds(demo);
      // fastForward dispara cada timer no máximo uma vez, como um notebook que acorda.
      await page.clock.fastForward(240_000);
      await expectEqual(() => readSeconds(demo), before - 240);
    },
  },
  {
    name: "ao voltar para a aba, corrige sem esperar o timer",
    run: async ({ page, demo }) => {
      await openWithStoppedClock(page, demo);
      const before = await readSeconds(demo);
      // Muda a hora sem disparar timer nenhum.
      await page.clock.setSystemTime("2023-01-01T00:02:30Z");
      await returnToTab(page);
      await expectEqual(() => readSeconds(demo), before - 120);
    },
  },
  {
    name: "não pula nenhum segundo",
    run: async ({ page, demo }) => {
      await openWithStoppedClock(page, demo);
      const before = await readSeconds(demo);
      for (let step = 1; step <= 5; step++) {
        await page.clock.runFor(1000);
        await expectEqual(() => readSeconds(demo), before - step);
      }
    },
  },
  {
    name: "onExpire roda uma vez por prazo",
    run: async ({ page, demo }) => {
      await openWithStoppedClock(page, demo);
      const interactive = findState(demo, INTERACTIVE);
      const start = interactive.getByRole("button", { name: "Enviar código" });
      await start.click();
      await page.clock.runFor(11_000);
      await expectEqual(() => readOutput(demo, "Vezes que expirou"), 0);
      await page.clock.runFor(1000);
      await expectEqual(() => readOutput(demo, "Vezes que expirou"), 1);
      await page.clock.fastForward(60_000);
      await returnToTab(page);
      await expectEqual(
        () => interactive.getByRole("status").textContent(),
        "Tempo esgotado",
      );
      await expectEqual(() => readOutput(demo, "Vezes que expirou"), 1);
      await start.click();
      await page.clock.fastForward(60_000);
      await expectEqual(() => readOutput(demo, "Vezes que expirou"), 2);
    },
  },
  {
    name: "o leitor de tela ouve só os marcos",
    run: async ({ page, demo }) => {
      await openWithStoppedClock(page, demo);
      await findState(demo, FIVE_MINUTES)
        .getByRole("status")
        .evaluate((status) => {
          const heard = [status.textContent];
          new MutationObserver(() => heard.push(status.textContent)).observe(
            status,
            { childList: true, characterData: true, subtree: true },
          );
          Object.assign(window, { heard });
        });
      await page.clock.runFor(300_000);
      await expectEqual(
        () => page.evaluate(() => Reflect.get(window, "heard")),
        [
          "Faltam menos de 5 minutos",
          "Falta menos de 1 minuto",
          "Faltam menos de 10 segundos",
          "Tempo esgotado",
        ],
      );
    },
  },
  {
    name: "prazo estendido com a mesma hora do servidor não ganha tempo a mais",
    run: async ({ page, demo }) => {
      await openWithStoppedClock(page, demo);
      const before = await readSeconds(demo, SESSION);
      await page.clock.runFor(100_000);
      await expectEqual(() => readSeconds(demo, SESSION), before - 100);
      await demo.getByRole("button", { name: "Mais 5 minutos" }).click();
      await expectEqual(() => readSeconds(demo, SESSION), before - 100 + 300);
    },
  },
  {
    name: "atrasar o relógio da máquina no meio não devolve tempo",
    run: async ({ page, demo }) => {
      await openWithStoppedClock(page, demo);
      const before = await readSeconds(demo);
      await page.clock.setSystemTime("2022-12-31T23:50:30Z");
      await returnToTab(page);
      await expectEqual(() => readSeconds(demo), before);
      await page.clock.runFor(2000);
      await expectEqual(() => readSeconds(demo), before - 2);
    },
  },
  {
    name: "se o servidor diz que ainda falta tempo, o fim avisa de novo",
    run: async ({ page, demo }) => {
      await openWithStoppedClock(page, demo);
      const count = () => readOutput(demo, "Vezes que acabou");
      await demo.getByRole("button", { name: "Mais 5 minutos" }).click();
      await page.clock.fastForward(700_000);
      await expectEqual(count, 1);
      await demo.getByRole("button", { name: "Servidor diz" }).click();
      await expectEqual(() => readSeconds(demo, SESSION), 3);
      await page.clock.runFor(3000);
      await expectEqual(count, 2);
      await page.clock.fastForward(60_000);
      await expectEqual(count, 2);
    },
  },
];
