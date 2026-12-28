import type { Locator, Page } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import {
  expectEqual,
  findState,
  isFocused,
  readOutput,
} from "../../scripts/e2e.util.ts";

const FILTERS = "Filtros na URL";
const URL_WITH_FILTERS = "?page=4&status=paid&city=Olinda&utm_source=email";

const findTrigger = (demo: Locator) =>
  findState(demo, FILTERS).getByRole("button", { name: /Filtros/ });
const findCity = (page: Page) => page.getByLabel("Cidade", { exact: true });
const readUrl = (demo: Locator) => readOutput(demo, "URL");
// O painel cobre a tela. O Voltar do navegador funciona assim mesmo.
const goBack = (demo: Locator) =>
  findState(demo, FILTERS)
    .getByText("Voltar", { exact: true })
    .evaluate((button) => {
      if (button instanceof HTMLElement) button.click();
    });
const click = (page: Page, name: string) =>
  page.getByRole("dialog").getByRole("button", { name }).click();

export const scenarios: IE2eScenario[] = [
  {
    name: "fechar sem aplicar descarta o rascunho, mesmo reabrindo na animação",
    run: async ({ page, demo }) => {
      for (const close of [
        () => page.keyboard.press("Escape"),
        () => click(page, "Fechar"),
      ]) {
        await findTrigger(demo).click();
        await findCity(page).fill("Recife");
        await page.getByRole("radio", { name: "Atrasado" }).click();
        await close();
        // Clique sem esperar a animação de saída terminar.
        await findTrigger(demo).evaluate((button) => {
          if (button instanceof HTMLElement) button.click();
        });
        await expectEqual(() => findCity(page).inputValue(), "Olinda");
        await expectEqual(
          () => page.getByRole("radio", { name: "Pago" }).isChecked(),
          true,
        );
        await page.keyboard.press("Escape");
        await page.getByRole("dialog").waitFor({ state: "detached" });
      }
      await expectEqual(() => readUrl(demo), URL_WITH_FILTERS);
    },
  },
  {
    name: "reaberto no meio da saída, o fundo não fica por cima do painel",
    run: async ({ page, demo }) => {
      const trigger = findTrigger(demo);
      for (const delayMs of [170, 220]) {
        await trigger.click();
        await page.getByRole("dialog").waitFor();
        await page.waitForTimeout(600);
        await page.keyboard.press("Escape");
        await page.waitForTimeout(delayMs);
        await trigger.evaluate((button) => {
          if (button instanceof HTMLElement) button.click();
        });
        await page.waitForTimeout(600);
        await expectEqual(
          () =>
            findCity(page).evaluate((input) => {
              const { x, y } = input.getBoundingClientRect();
              return document.elementFromPoint(x + 5, y + 5) === input;
            }),
          true,
        );
        await expectEqual(
          () =>
            page
              .getByRole("dialog")
              .evaluate((dialog) => dialog.contains(document.activeElement)),
          true,
        );
        await click(page, "Fechar");
        await page.getByRole("dialog").waitFor({ state: "detached" });
        await expectEqual(() => isFocused(trigger), true);
      }
    },
  },
  {
    name: "aplicar volta à página 1, conta os ativos e devolve o foco",
    width: 375,
    run: async ({ page, demo }) => {
      const trigger = findTrigger(demo);
      await expectEqual(() => trigger.textContent(), "Filtros22 ativos");
      await trigger.click();
      await page.getByLabel("Só presentes").click();
      await expectEqual(() => readUrl(demo), URL_WITH_FILTERS);
      await click(page, "Aplicar");
      await expectEqual(
        () => readUrl(demo),
        "?utm_source=email&status=paid&city=Olinda&onlyGift=true",
      );
      await expectEqual(() => trigger.textContent(), "Filtros33 ativos");
      await expectEqual(() => isFocused(trigger), true);
    },
  },
  {
    name: "Enter aplica sem enviar o formulário da tela",
    run: async ({ page, demo }) => {
      await findTrigger(demo).click();
      await findCity(page).fill("Caruaru");
      await findCity(page).press("Enter");
      await expectEqual(
        () => readUrl(demo),
        "?utm_source=email&status=paid&city=Caruaru",
      );
      await expectEqual(
        () => readOutput(demo, "Envios do formulário da tela"),
        0,
      );
    },
  },
  {
    name: "limpar tira os filtros da URL e zera a contagem",
    width: 375,
    run: async ({ page, demo }) => {
      const trigger = findTrigger(demo);
      await trigger.click();
      await click(page, "Limpar");
      await expectEqual(() => readUrl(demo), "?utm_source=email");
      await expectEqual(() => trigger.textContent(), "Filtros");
      await trigger.click();
      await expectEqual(() => findCity(page).inputValue(), "");
    },
  },
  {
    name: "campo opcional conta no botão, e limpar tira",
    run: async ({ page, demo }) => {
      const trigger = demo.getByRole("button", { name: /Filtrar notas/ });
      await trigger.click();
      await page.getByLabel("Cidade da nota").fill("Olinda");
      await click(page, "Aplicar");
      await expectEqual(() => trigger.textContent(), "Filtrar notas11 ativo");
      await trigger.click();
      await click(page, "Limpar");
      await expectEqual(() => trigger.textContent(), "Filtrar notas");
      await expectEqual(() => readOutput(demo, "Filtros das notas"), {
        city: "[undefined]",
      });
    },
  },
  {
    name: "Voltar com o painel aberto refaz o rascunho sem edição, e mantém o editado",
    run: async ({ page, demo }) => {
      await findTrigger(demo).click();
      await expectEqual(() => findCity(page).inputValue(), "Olinda");
      await goBack(demo);
      await expectEqual(() => findCity(page).inputValue(), "");
      await click(page, "Aplicar");
      await expectEqual(() => readUrl(demo), "?utm_source=email&status=late");

      await page.reload();
      await findTrigger(demo).click();
      await findCity(page).fill("Recife");
      await goBack(demo);
      await expectEqual(() => readUrl(demo), "?status=late&utm_source=email");
      await expectEqual(() => findCity(page).inputValue(), "Recife");
    },
  },
  {
    name: "período no calendário, por cima do painel, entra no rascunho",
    width: 375,
    run: async ({ page, demo }) => {
      await findTrigger(demo).click();
      await page.getByRole("button", { name: /Período/ }).click();
      await page.getByRole("button", { name: "Hoje", exact: true }).click();
      await expectEqual(() => readUrl(demo), URL_WITH_FILTERS);
      await click(page, "Aplicar");
      await expectEqual(
        async () =>
          /&from=\d{4}-\d{2}-\d{2}&to=\d{4}/.test(await readUrl(demo)),
        true,
      );
      await expectEqual(
        () => findTrigger(demo).textContent(),
        "Filtros33 ativos",
      );
    },
  },
];
