import type { Locator } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, isFocused, readOutput } from "../../scripts/e2e.util.ts";

const API = "Enviado à API";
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
    run: async ({ demo }) => {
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
    run: async ({ page, demo }) => {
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
    run: async ({ demo }) => {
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
    run: async ({ demo }) => {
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
    run: async ({ demo }) => {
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
];
