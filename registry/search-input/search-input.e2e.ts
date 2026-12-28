import type { Locator, Page } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, isFocused, readOutput } from "../../scripts/e2e.util.ts";

const KEY_MS = 90;

// Com a máquina carregada, o relógio de verdade faria uma pausa entre as teclas virar busca.
async function stopClock(page: Page, demo: Locator) {
  await page.clock.install();
  await page.reload();
  await demo.waitFor();
  await page.clock.pauseAt(Date.now() + 60_000);
}

async function typeText(page: Page, input: Locator, text: string) {
  for (const letter of text) {
    await input.pressSequentially(letter);
    await page.clock.runFor(KEY_MS);
  }
}

export const scenarios: IE2eScenario[] = [
  {
    name: "valor antigo que chega atrasado não sobrescreve quem digita",
    run: async ({ page, demo }) => {
      await stopClock(page, demo);
      const input = demo.getByLabel("Buscar pedido");
      await input.fill("mar");
      await page.clock.runFor(300);
      await expectEqual(() => readOutput(demo, "Buscas"), ["mar"]);
      // "mar" volta 700 ms depois, no meio desta digitação.
      await typeText(page, input, "ia da silva");
      await expectEqual(() => readOutput(demo, "Valor devolvido"), "mar");
      await expectEqual(() => input.inputValue(), "maria da silva");
      await page.clock.runFor(300);
      await page.clock.runFor(700);
      await expectEqual(
        () => readOutput(demo, "Valor devolvido"),
        "maria da silva",
      );
      await page.clock.runFor(1000);
      await expectEqual(() => input.inputValue(), "maria da silva");
      await expectEqual(
        () => readOutput(demo, "Buscas"),
        ["mar", "maria da silva"],
      );
    },
  },
  {
    name: "limpar e digitar outra coisa, com a resposta antiga ainda no caminho",
    run: async ({ page, demo }) => {
      await stopClock(page, demo);
      const input = demo.getByLabel("Buscar pedido");
      await input.fill("mar");
      await page.clock.runFor(300);
      await page.clock.runFor(200);
      await input.fill("");
      await expectEqual(() => readOutput(demo, "Buscas"), ["mar", ""]);
      // "mar" volta no meio desta digitação, já depois de limpar.
      await typeText(page, input, "bianca lima");
      await expectEqual(() => input.inputValue(), "bianca lima");
      await page.clock.runFor(300);
      await expectEqual(
        () => readOutput(demo, "Buscas"),
        ["mar", "", "bianca lima"],
      );
    },
  },
  {
    name: "uma pausa depois do espaço não come o espaço",
    run: async ({ demo }) => {
      const input = demo.getByLabel("Buscar cliente");
      await input.fill("léo ");
      await expectEqual(() => readOutput(demo, "URL"), "?q=l%C3%A9o");
      await input.pressSequentially("lima");
      await expectEqual(() => input.inputValue(), "léo lima");
      await expectEqual(() => readOutput(demo, "URL"), "?q=l%C3%A9o+lima");
    },
  },
  {
    name: "valor trocado por fora atualiza o campo, inclusive para um texto já digitado",
    width: 375,
    run: async ({ page, demo }) => {
      const input = demo.getByLabel("Buscar cliente");
      const back = demo.getByRole("button", { name: "Busca anterior" });
      await input.fill("bia");
      await expectEqual(() => readOutput(demo, "URL"), "?q=bia");
      await input.fill("bia lima");
      await expectEqual(() => readOutput(demo, "URL"), "?q=bia+lima");
      await back.click();
      await expectEqual(() => input.inputValue(), "bia");
      // A troca por fora cancela o que ainda esperava. Sem clique: sair do campo enviaria o texto.
      await input.fill("bianca");
      await back.dispatchEvent("click");
      await expectEqual(() => input.inputValue(), "ana");
      await page.waitForTimeout(500);
      await expectEqual(() => readOutput(demo, "URL"), "?q=ana");
      await expectEqual(() => readOutput(demo, "Buscas guardadas"), 1);
    },
  },
  {
    name: "limpar filtros antes da espera descarta o texto, e a busca não volta",
    run: async ({ page, demo }) => {
      const input = demo.getByLabel("Buscar cliente");
      const clear = demo.getByRole("button", { name: "Limpar filtros" });
      await clear.click();
      await input.fill("mar");
      await clear.click();
      await expectEqual(() => input.inputValue(), "");
      await page.waitForTimeout(500);
      await expectEqual(() => readOutput(demo, "URL"), "");
    },
  },
  {
    name: "onChange que lança erro não marca o texto como enviado",
    expectedErrors: /A primeira busca falhou/,
    run: async ({ page, demo }) => {
      const input = demo.getByLabel("Buscar contrato");
      await input.fill("aluguel");
      await page.waitForTimeout(500);
      await expectEqual(() => readOutput(demo, "Contrato"), "");
      await input.press("Enter");
      await expectEqual(() => readOutput(demo, "Contrato"), "aluguel");
      await expectEqual(() => input.inputValue(), "aluguel");
    },
  },
  {
    name: "limpar e Enter agem na hora, uma vez, e o foco fica no campo",
    run: async ({ page, demo }) => {
      await page.clock.install();
      await page.reload();
      await demo.waitFor();
      await page.clock.pauseAt(Date.now() + 60_000);
      const input = demo.getByLabel("Buscar cliente");
      await input.fill("caio");
      await expectEqual(() => readOutput(demo, "URL"), "?q=ana");
      await input.press("Enter");
      await expectEqual(() => readOutput(demo, "URL"), "?q=caio");
      await input.press("Enter");
      await demo.getByRole("button", { name: "Limpar busca" }).click();
      await expectEqual(() => readOutput(demo, "URL"), "");
      await expectEqual(() => isFocused(input), true);
      await page.clock.runFor(2000);
      await expectEqual(() => readOutput(demo, "Buscas guardadas"), 3);

      await input.fill("davi");
      await input.press("Enter");
      await input.press("Control+A");
      await input.press("Delete");
      await expectEqual(() => readOutput(demo, "URL"), "");
    },
  },
  {
    name: "sair do campo envia na hora, e o botão de limpar não envia o texto antes",
    run: async ({ page, demo }) => {
      await stopClock(page, demo);
      const input = demo.getByLabel("Buscar pedido");
      await input.fill("mar");
      await demo.getByLabel("Buscar cliente").click();
      await expectEqual(() => readOutput(demo, "Buscas"), ["mar"]);
      await page.clock.runFor(2000);
      await expectEqual(() => readOutput(demo, "Buscas"), ["mar"]);

      await input.fill("maria");
      await demo.getByRole("button", { name: "Limpar busca" }).last().click();
      await expectEqual(() => readOutput(demo, "Buscas"), ["mar", ""]);
    },
  },
  {
    name: "Enter não envia o formulário em volta",
    run: async ({ demo }) => {
      const input = demo.getByLabel("Buscar produto");
      await input.fill("caneta");
      await input.press("Enter");
      await expectEqual(() => readOutput(demo, "Produto"), "caneta");
      await expectEqual(() => readOutput(demo, "Envios do formulário"), 0);
    },
  },
  {
    name: "não busca durante a composição de texto",
    run: async ({ page, demo }) => {
      const session = await page.context().newCDPSession(page);
      const input = demo.getByLabel("Buscar pedido");
      await input.focus();
      await session.send("Input.imeSetComposition", {
        text: "とう",
        selectionStart: 2,
        selectionEnd: 2,
      });
      await page.waitForTimeout(700);
      await expectEqual(() => input.inputValue(), "とう");
      await expectEqual(() => readOutput(demo, "Buscas"), []);
      await session.send("Input.insertText", { text: "東京" });
      await expectEqual(() => readOutput(demo, "Buscas"), ["東京"]);
    },
  },
];
