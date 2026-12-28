import type { Locator, Page } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import {
  expectEqual,
  findState,
  isFocused,
  readOutput,
} from "../../scripts/e2e.util.ts";

const API = "Enviado à API";
const URL_SEARCH = "Search da página";
const findList = (demo: Locator) =>
  findState(demo, "135 pedidos em uma API lenta, de exemplo");
const findUrlList = (demo: Locator) =>
  findState(demo, "A mesma lista, com o estado na URL");
const readAddress = (page: Page) => page.evaluate(() => window.location.search);
const readHistory = (page: Page) => page.evaluate(() => window.history.length);
const goBack = (page: Page) => page.evaluate(() => window.history.back());
const click = (demo: Locator, name: string) =>
  demo.getByRole("button", { name, exact: true }).click();
const readFirst = (demo: Locator) =>
  demo.locator("tbody tr").first().locator("td").first().textContent();
const readRange = (demo: Locator) =>
  demo.getByRole("navigation").getByRole("status").textContent();
const readPage = async (demo: Locator) => (await readOutput(demo, API)).page;
const readBusy = (demo: Locator) =>
  demo
    .locator('[data-slot="data-table"] [aria-busy]')
    .getAttribute("aria-busy");

export const scenarios: IE2eScenario[] = [
  {
    name: "a primeira página vai como 1, e a anterior fica na tela enquanto a nova carrega",
    run: async (context) => {
      const demo = findList(context.demo);
      await expectEqual(() => demo.getByRole("navigation").count(), 0);
      await expectEqual(() => demo.locator("tbody tr").count(), 10);
      await expectEqual(() => readFirst(demo), "PED-1001");
      await expectEqual(() => readPage(demo), 1);
      await expectEqual(() => readBusy(demo), "false");

      const next = demo.getByRole("button", { name: "Próxima página" });
      await next.press("Enter");
      await expectEqual(() => readPage(demo), 2);
      await expectEqual(() => readRange(demo), "Carregando página 2");
      await expectEqual(() => readBusy(demo), "true");
      await expectEqual(() => readFirst(demo), "PED-1001");
      await expectEqual(() => readFirst(demo), "PED-1011");
      await expectEqual(() => readRange(demo), "Mostrando 11 a 20 de 135");
      await expectEqual(() => isFocused(next), true);
    },
  },
  {
    name: "buscar, ordenar e trocar o tamanho voltam à página 1",
    run: async ({ page, ...context }) => {
      const demo = findList(context.demo);
      const last = demo.getByRole("button", { name: "Última página" });
      await last.click();
      await expectEqual(() => readPage(demo), 14);
      await expectEqual(() => readFirst(demo), "PED-1131");
      await demo.getByLabel("Cliente").fill("exemplo");
      await expectEqual(() => readPage(demo), 1);
      await expectEqual(() => readRange(demo), "Mostrando 1 a 10 de 27");

      await last.click();
      await expectEqual(() => readPage(demo), 3);
      await expectEqual(() => readRange(demo), "Mostrando 21 a 27 de 27");
      const total = demo.getByRole("button", { name: "Total" });
      await total.click();
      await expectEqual(() => readOutput(demo, API), {
        page: 1,
        pageSize: 10,
        sort: { id: "total", desc: false },
        search: "exemplo",
        status: "",
      });
      await expectEqual(
        () => demo.locator('th[aria-sort="ascending"]').textContent(),
        "Total",
      );

      await expectEqual(() => readBusy(demo), "false");
      await last.click();
      await expectEqual(() => readPage(demo), 3);
      await demo.getByRole("combobox").press("Enter");
      const option = page.getByRole("option", { name: "20", exact: true });
      await option.click();
      await expectEqual(() => readPage(demo), 1);
      await expectEqual(() => readRange(demo), "Mostrando 1 a 20 de 27");
      await expectEqual(() => demo.locator("tbody tr").count(), 20);
    },
  },
  {
    name: "página 99 vira a última, só depois de o total dela chegar",
    run: async (context) => {
      const demo = findList(context.demo);
      await expectEqual(() => readFirst(demo), "PED-1001");
      await demo.getByRole("button", { name: "Abrir a página 99" }).click();
      await expectEqual(() => readRange(demo), "Carregando página 99");
      await expectEqual(() => readPage(demo), 14);
      await expectEqual(() => readFirst(demo), "PED-1131");
      await expectEqual(() => readRange(demo), "Mostrando 131 a 135 de 135");
    },
  },
  {
    name: "página que falha mostra o erro, e dá para voltar",
    width: 375,
    run: async (context) => {
      const demo = findList(context.demo);
      await demo.getByRole("button", { name: "Página 3 com falha" }).click();
      const next = demo.getByRole("button", { name: "Próxima página" });
      await next.click();
      await expectEqual(() => readFirst(demo), "PED-1011");
      await next.press("Enter");
      await expectEqual(
        () => demo.getByRole("alert").textContent(),
        "Não foi possível carregar a lista.",
      );
      await expectEqual(() => readPage(demo), 3);
      await expectEqual(() => readRange(demo), "Página 3 não carregou");
      await expectEqual(() => isFocused(next), true);
      await demo.getByRole("button", { name: "Página anterior" }).click();
      await expectEqual(() => readFirst(demo), "PED-1011");
      await expectEqual(() => demo.getByRole("alert").count(), 0);
    },
  },
  {
    name: "busca nova que falha não mostra o total da anterior",
    run: async (context) => {
      const demo = findList(context.demo);
      const search = demo.getByLabel("Cliente");
      const offline = demo.getByRole("button", { name: "API fora do ar" });
      const bar = demo.getByRole("navigation");
      await expectEqual(() => readRange(demo), "Mostrando 1 a 10 de 135");
      await offline.click();
      // A mesma lista: o total continua valendo.
      await expectEqual(() => readRange(demo), "Página 1 não carregou");
      await expectEqual(() => bar.getByText("Página 1 de 14").count(), 1);
      // A ordem não muda quantos são.
      await demo.getByRole("button", { name: "Total" }).click();
      await expectEqual(() => readRange(demo), "Página 1 não carregou");
      await expectEqual(() => bar.getByText("Página 1 de 14").count(), 1);

      await search.fill("exemplo");
      await expectEqual(() => demo.getByRole("alert").count(), 1);
      await expectEqual(() => bar.count(), 0);
      await offline.click();
      await expectEqual(() => readRange(demo), "Mostrando 1 a 10 de 27");
    },
  },
  {
    name: "na URL, Voltar da página 2 vai à 1, e ordem, busca e correção não criam registro",
    run: async ({ page, ...context }) => {
      const demo = findUrlList(context.demo);
      const start = await readHistory(page);
      await expectEqual(() => readRange(demo), "Mostrando 1 a 10 de 135");
      await click(demo, "Próxima página");
      await expectEqual(() => readAddress(page), "?page=2");
      await expectEqual(() => readHistory(page), start + 1);
      await goBack(page);
      await expectEqual(() => readAddress(page), "");
      await expectEqual(() => readRange(demo), "Mostrando 1 a 10 de 135");

      await click(demo, "Última página");
      await expectEqual(() => readFirst(demo), "PED-1131");
      await click(demo, "Total");
      await expectEqual(() => readAddress(page), "?sortBy=total");
      await demo.getByLabel("Buscar na URL").fill("exemplo");
      await expectEqual(
        () => readAddress(page),
        "?search=exemplo&sortBy=total",
      );
      await expectEqual(() => readRange(demo), "Mostrando 1 a 10 de 27");
      await expectEqual(() => readHistory(page), start + 1);

      // O link é um passo. A correção para a última troca esse passo, e Voltar não cai na 99 de novo.
      await click(demo, "Link para a página 99");
      await expectEqual(
        () => readAddress(page),
        "?search=exemplo&page=3&sortBy=total",
      );
      await expectEqual(() => readHistory(page), start + 2);
      await goBack(page);
      await expectEqual(
        () => readAddress(page),
        "?search=exemplo&sortBy=total",
      );
    },
  },
  {
    name: "na URL, busca nova com a API fora não mostra o total da anterior",
    run: async (context) => {
      const demo = findUrlList(context.demo);
      const bar = demo.getByRole("navigation");
      await expectEqual(() => readRange(demo), "Mostrando 1 a 10 de 135");
      await click(demo, "API fora");
      await expectEqual(() => readRange(demo), "Página 1 não carregou");
      await demo.getByLabel("Buscar na URL").fill("exemplo");
      await expectEqual(
        async () => (await readOutput(demo, URL_SEARCH)).search,
        "exemplo",
      );
      await expectEqual(() => demo.getByRole("alert").count(), 1);
      await expectEqual(() => bar.count(), 0);
    },
  },
  {
    name: "404 depois do fim volta uma página, e o link muito longe vai à 1",
    run: async ({ page, ...context }) => {
      const demo = findUrlList(context.demo);
      await click(demo, "404 depois da última página");
      await expectEqual(() => readRange(demo), "Mostrando 1 a 10 de 135");
      const start = await readHistory(page);
      await click(demo, "Link para a página 15");
      await expectEqual(() => readRange(demo), "Mostrando 131 a 135 de 135");
      await expectEqual(() => readAddress(page), "?page=14");
      await expectEqual(() => readHistory(page), start + 1);
      await expectEqual(() => demo.getByRole("alert").count(), 0);

      await click(demo, "Link para a página 99");
      await expectEqual(() => readRange(demo), "Mostrando 1 a 10 de 135");
      await expectEqual(() => readAddress(page), "");
    },
  },
  {
    name: "404 na página 1 mostra o erro, sem laço",
    width: 375,
    run: async ({ page, ...context }) => {
      const demo = findUrlList(context.demo);
      await expectEqual(() => readRange(demo), "Mostrando 1 a 10 de 135");
      await click(demo, "404 em tudo");
      await expectEqual(
        () => demo.getByRole("alert").textContent(),
        "Não foi possível carregar a lista.",
      );
      await expectEqual(() => readAddress(page), "");
      await expectEqual(() => readRange(demo), "Página 1 não carregou");
    },
  },
];
