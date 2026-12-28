import type { Locator } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import {
  expectEqual,
  findState,
  isFocused,
  readOutput,
} from "../../scripts/e2e.util.ts";

const scrollToEnd = (region: Locator) =>
  region.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });

// Sem a primeira: no React de desenvolvimento, o modo estrito cancela e refaz a primeira busca.
const readNextRequests = async (demo: Locator, id: string) => {
  const pages: number[] = await readOutput(demo, `Páginas pedidas: ${id}`);
  return pages.filter((page) => page > 1);
};

const countItems = (scope: Locator) => scope.getByRole("listitem").count();

export const scenarios: IE2eScenario[] = [
  {
    name: "uma rolagem pede uma página, sem repetir, até o fim",
    run: async ({ page, demo }) => {
      const region = demo.getByRole("region", { name: "extrato" });
      const readRequests = () => readNextRequests(demo, "extrato");
      await expectEqual(() => countItems(region), 8);
      await region.scrollIntoViewIfNeeded();

      await scrollToEnd(region);
      await expectEqual(() => countItems(region), 15);
      // Sem rolar de novo, a próxima não pode sair sozinha.
      await page.waitForTimeout(600);
      await expectEqual(readRequests, [2]);

      await scrollToEnd(region);
      await expectEqual(() => countItems(region), 22);
      await region.getByText("Fim da lista").waitFor();
      await scrollToEnd(region);
      await page.waitForTimeout(300);
      await expectEqual(readRequests, [2, 3]);
    },
  },
  {
    name: "página pequena: cada rolagem até o fim pede a próxima",
    run: async ({ page, demo }) => {
      const region = demo.getByRole("region", { name: "Páginas pequenas" });
      const readRequests = () => readNextRequests(demo, "pequenas");
      await region.scrollIntoViewIfNeeded();
      await expectEqual(() => countItems(region), 8);
      for (const count of [9, 10, 11]) {
        await scrollToEnd(region);
        await expectEqual(() => countItems(region), count);
        // O fim continua à vista, mas ninguém rolou.
        await page.waitForTimeout(400);
        await expectEqual(() => countItems(region), count);
      }
      await expectEqual(readRequests, [2, 3, 4]);
    },
  },
  {
    name: "chegar ao fim durante uma atualização não perde o pedido",
    run: async ({ demo }) => {
      const state = findState(demo, "Páginas pequenas");
      const region = state.getByRole("region");
      const readRequests = () => readOutput(demo, "Páginas pedidas: pequenas");
      await region.scrollIntoViewIfNeeded();
      await expectEqual(() => countItems(region), 8);
      await state.getByRole("button", { name: "Atualizar" }).click();
      await scrollToEnd(region);
      await expectEqual(readRequests, [1, 1, 2]);
      await expectEqual(() => countItems(region), 9);
    },
  },
  {
    name: "sem conexão, o clique em Carregar mais avisa, e a página vem depois",
    width: 375,
    run: async ({ page, demo }) => {
      const region = demo.getByRole("region", { name: "Páginas pequenas" });
      await expectEqual(() => countItems(region), 8);
      await page.evaluate(() => window.dispatchEvent(new Event("offline")));
      await region.getByRole("button", { name: "Carregar mais" }).click();
      const status = region.getByRole("status");
      await expectEqual(
        () => status.textContent(),
        "Sem conexão. A lista continua quando a internet voltar.",
      );
      await checkView({ page, demo });
      await page.evaluate(() => window.dispatchEvent(new Event("online")));
      await expectEqual(() => countItems(region), 9);
      await expectEqual(() => status.textContent(), "");
    },
  },
  {
    name: "lista curta não dispara em sequência",
    run: async ({ page, demo }) => {
      const state = findState(
        demo,
        "Curta: cabe na tela e não dispara sozinha",
      );
      const readRequests = () => readOutput(demo, "Páginas pedidas: curta");
      await state.getByText("Aviso 1").waitFor();
      await state.scrollIntoViewIfNeeded();
      // Rolar a página com o fim à vista pode pedir uma. Parado, nada sai.
      await page.waitForTimeout(600);
      const requests: number[] = await readRequests();
      await page.waitForTimeout(600);
      await expectEqual(readRequests, requests);
      await state.getByRole("button", { name: "Carregar mais" }).click();
      const next = requests.length + 1;
      await state.getByText(`Aviso ${next}`).waitFor();
      await page.waitForTimeout(600);
      await expectEqual(readRequests, [...requests, next]);
    },
  },
  {
    name: "pelo teclado: erro na página 3 mantém as outras, e o foco não se perde",
    width: 375,
    run: async ({ page, demo }) => {
      const region = demo.getByRole("region", { name: "erro" });
      const readRequests = () => readNextRequests(demo, "erro");
      const button = region.getByRole("button");
      await button.focus();
      // Dois Enter seguidos não pedem a página duas vezes.
      await page.keyboard.press("Enter");
      await page.keyboard.press("Enter");
      await expectEqual(() => countItems(region), 15);
      await expectEqual(readRequests, [2]);
      await expectEqual(() => isFocused(button), true);

      await page.keyboard.press("Enter");
      await region.getByRole("alert").waitFor();
      await expectEqual(() => countItems(region), 15);
      await expectEqual(() => region.getByRole("alert").count(), 1);
      await checkView({ page, demo });
      // Com erro, rolar não insiste.
      await region.evaluate((element) => {
        element.scrollTop = 0;
      });
      await page.waitForTimeout(100);
      await scrollToEnd(region);
      await page.waitForTimeout(400);
      await expectEqual(readRequests, [2, 3]);

      await expectEqual(() => button.textContent(), "Tentar de novo");
      await expectEqual(() => isFocused(button), true);
      await page.keyboard.press("Enter");
      await expectEqual(() => countItems(region), 22);
      await expectEqual(readRequests, [2, 3, 3]);
      const end = region.getByRole("status");
      await expectEqual(() => end.textContent(), "Fim da lista");
      await expectEqual(() => isFocused(end), true);
    },
  },
  {
    name: "vazia mostra o vazio, sem botão",
    run: async ({ demo }) => {
      const state = findState(demo, "Vazia");
      await state.getByText("Nenhum resultado").waitFor();
      await expectEqual(() => state.getByRole("button").count(), 0);
    },
  },
];
