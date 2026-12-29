import type { Locator } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import {
  expectEqual,
  findState,
  isFocused,
  readOutput,
} from "../../scripts/e2e.util.ts";
import {
  SLOW_ROUTE_TITLE,
  TABLE_TITLE,
} from "./data-table-toolbar.demo.title.ts";

const SEARCHES = "Buscas enviadas";
const SEARCH_TEXT = "exemplo";
const readRange = (demo: Locator) =>
  demo.getByRole("navigation").getByRole("status").textContent();
const readHeaders = async (demo: Locator) =>
  (await demo.locator("thead th").allTextContents()).map((text) => text.trim());
const findSearch = (demo: Locator) =>
  demo.getByRole("searchbox", { name: "Buscar cliente" });

export const scenarios: IE2eScenario[] = [
  {
    name: "a busca espera a pessoa parar de digitar e volta à página 1",
    run: async ({ demo: item }) => {
      const demo = findState(item, TABLE_TITLE);
      await demo.getByRole("button", { name: "Última página" }).click();
      await expectEqual(() => readRange(demo), "Mostrando 131 a 135 de 135");
      const search = findSearch(demo);
      await search.pressSequentially(SEARCH_TEXT, { delay: 50 });
      const readSent = (): Promise<string[]> => readOutput(demo, SEARCHES);
      await expectEqual(
        async () => (await readSent()).slice(-1),
        [SEARCH_TEXT],
      );
      await expectEqual(() => readRange(demo), "Mostrando 1 a 10 de 27");
      // Máquina lenta atrasa uma tecla além da espera, e sai uma busca parcial. Uma por letra, nunca.
      const { length } = await readSent();
      await expectEqual(async () => length < SEARCH_TEXT.length, true);
      await expectEqual(() => search.inputValue(), SEARCH_TEXT);
    },
  },
  {
    name: "filtro e busca se somam, e limpar tira os dois de uma vez, sem perder o foco",
    run: async ({ page, demo: item }) => {
      const demo = findState(item, TABLE_TITLE);
      const status = demo.getByRole("combobox", { name: "Situação" });
      await status.press("Enter");
      await page.getByRole("option", { name: "Cancelado" }).click();
      await expectEqual(() => readRange(demo), "Mostrando 1 a 10 de 19");
      const search = findSearch(demo);
      await search.fill("exemplo");
      await expectEqual(() => readRange(demo), "Mostrando 1 a 4 de 4");
      const clear = demo.getByRole("button", { name: "Limpar filtros" });
      // Sair do campo envia o texto na hora, e a limpeza vem por cima dele.
      await search.fill("exemplo de novo");
      await clear.press("Enter");
      await expectEqual(() => readRange(demo), "Mostrando 1 a 10 de 135");
      await expectEqual(() => search.inputValue(), "");
      await expectEqual(() => status.textContent(), "Situação: todos");
      await expectEqual(() => isFocused(clear), true);
      await expectEqual(() => clear.getAttribute("aria-disabled"), "true");
      await expectEqual(
        () => readOutput(demo, SEARCHES),
        ["exemplo", "exemplo de novo"],
      );
    },
  },
  {
    name: "coluna escondida some, continua assim ao recarregar, e a última não sai",
    width: 375,
    run: async ({ page, demo: item }) => {
      const demo = findState(item, TABLE_TITLE);
      await demo.getByRole("button", { name: "Colunas" }).press("Enter");
      const toItem = (name: string) =>
        page.getByRole("menuitemcheckbox", { name });
      await toItem("Cliente").click();
      await toItem("Data").click();
      await expectEqual(
        () => readHeaders(demo),
        ["Pedido", "Situação", "Total"],
      );
      await page.reload();
      await expectEqual(
        () => readHeaders(demo),
        ["Pedido", "Situação", "Total"],
      );
      await demo.getByRole("button", { name: "Colunas" }).press("Enter");
      await expectEqual(
        () => toItem("Cliente").getAttribute("aria-checked"),
        "false",
      );
      await toItem("Situação").click();
      await expectEqual(
        () => toItem("Total").getAttribute("aria-disabled"),
        "true",
      );
      await toItem("Cliente").click();
      await expectEqual(
        () => readHeaders(demo),
        ["Pedido", "Cliente", "Total"],
      );
    },
  },
  {
    name: "rota lenta: a busca que volta atrasada não apaga o que foi digitado",
    run: async ({ demo: item }) => {
      const demo = findState(item, SLOW_ROUTE_TITLE);
      const search = demo.getByRole("searchbox", { name: "Buscar produto" });
      const readSearches = () => readOutput(demo, "Buscas pedidas à rota");
      const readRoute = () => readOutput(demo, "Busca na rota");
      await search.pressSequentially("mar");
      await expectEqual(readSearches, ["mar"]);
      await search.pressSequentially("ia");
      await expectEqual(readSearches, ["mar", "maria"]);
      await expectEqual(readRoute, "mar");
      await search.pressSequentially("na");
      await expectEqual(readRoute, "mariana");
      await expectEqual(() => search.inputValue(), "mariana");
    },
  },
];
