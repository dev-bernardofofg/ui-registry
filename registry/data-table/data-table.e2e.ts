import type { Locator } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import {
  expectEqual,
  findState,
  isFocused,
  readOutput,
} from "../../scripts/e2e.util.ts";

const INTERACTIVE = "Interativo: 135 pedidos";
const DELIVERIES = "Campo vazio em parte das linhas e cabeçalho agrupado";

const readColumn = (state: Locator, column: number) =>
  state.locator(`tbody tr td:nth-child(${column})`).allTextContents();
const readFirst = async (state: Locator, column: number) =>
  (await readColumn(state, column))[0];
const readRange = (state: Locator) =>
  state.getByRole("navigation").getByRole("status").textContent();
const readAriaSort = (state: Locator) =>
  state
    .locator("th")
    .evaluateAll((headers) =>
      headers.map((header) => header.getAttribute("aria-sort")),
    );

export const scenarios: IE2eScenario[] = [
  {
    name: "ordenar vale para as 135 linhas, com acento, aria-sort e volta à página 1",
    run: async ({ demo }) => {
      const state = findState(demo, INTERACTIVE);
      const next = state.getByRole("button", { name: "Próxima página" });
      await next.click();
      await next.click();
      await expectEqual(() => readRange(state), "Mostrando 21 a 30 de 135");
      await expectEqual(() => readFirst(state, 1), "PED-1021");

      const customer = state.getByRole("button", { name: "Cliente" });
      await customer.press("Enter");
      await expectEqual(() => readRange(state), "Mostrando 1 a 10 de 135");
      await expectEqual(() => readFirst(state, 2), "Ágata Amostra");
      await expectEqual(
        () => readAriaSort(state),
        [null, "ascending", null, null, null],
      );
      await expectEqual(() => isFocused(customer), true);
      await customer.press("Enter");
      await expectEqual(() => readFirst(state, 2), "Zélia Teste");
      await expectEqual(
        () => readAriaSort(state),
        [null, "descending", null, null, null],
      );
      await customer.press("Enter");
      await expectEqual(() => readFirst(state, 1), "PED-1001");
      await expectEqual(
        () => readAriaSort(state),
        [null, null, null, null, null],
      );
    },
  },
  {
    name: "dinheiro ordena por valor, e não pelo texto",
    run: async ({ demo }) => {
      const state = findState(demo, INTERACTIVE);
      const total = state.getByRole("button", { name: "Total" });
      await total.click();
      await expectEqual(() => readFirst(state, 5), "R$\u00a0137,35");
      await total.click();
      await expectEqual(() => readFirst(state, 5), "R$\u00a013.322,95");
      await expectEqual(
        () => state.getByRole("button", { name: "Situação" }).count(),
        0,
      );
    },
  },
  {
    name: "campo vazio fica junto em uma ponta, com acento e negativo na ordem certa",
    run: async ({ demo }) => {
      const state = findState(demo, DELIVERIES);
      const driver = state.getByRole("button", { name: "Nome" });
      await driver.click();
      await expectEqual(
        async () => (await readColumn(state, 2)).slice(-5),
        ["", "Ágata", "bruno", "Érica", "Zélia"],
      );
      await driver.click();
      await expectEqual(
        async () => (await readColumn(state, 2)).slice(0, 5),
        ["Zélia", "Érica", "bruno", "Ágata", ""],
      );

      const balance = state.getByRole("button", { name: "Saldo" });
      const values = [-50, -5, 0, 3, 7, 8, 9, 10, 20, 40, 100].map(
        (value) => `${value},00`,
      );
      const readBalances = async () =>
        (await readColumn(state, 3)).map((text) =>
          text.replace(/^(-?)R\$\s/, "$1"),
        );
      await balance.click();
      await expectEqual(readBalances, ["", "", "", ...values]);
      await balance.click();
      await expectEqual(readBalances, [...values.reverse(), "", "", ""]);
    },
  },
  {
    name: "no cabeçalho agrupado, a célula vazia não tem botão nem aria-sort",
    run: async ({ demo }) => {
      const state = findState(demo, DELIVERIES);
      await state.getByRole("button", { name: "Entrega", exact: true }).click();
      await expectEqual(() => readFirst(state, 1), "ENT-1");
      await expectEqual(
        () => state.locator("thead button").allTextContents(),
        ["Entrega", "Nome", "Saldo"],
      );
      await expectEqual(() => state.locator("th[aria-sort]").count(), 1);
    },
  },
  {
    name: "filtrar volta à página 1, e página que deixou de existir não fica vazia",
    run: async ({ demo }) => {
      const state = findState(demo, INTERACTIVE);
      await state.getByRole("button", { name: "Última página" }).click();
      await expectEqual(() => readRange(state), "Mostrando 131 a 135 de 135");
      const search = state.getByLabel("Cliente ou pedido");
      await search.fill("exemplo");
      await expectEqual(() => readRange(state), "Mostrando 1 a 10 de 27");
      await search.fill("nada disso");
      await expectEqual(
        () => state.getByText("Nenhum registro encontrado.").count(),
        1,
      );
      await expectEqual(() => state.locator("tbody tr").count(), 0);
      await search.fill("");
      await expectEqual(() => readRange(state), "Mostrando 1 a 10 de 135");
    },
  },
  {
    name: "no celular, só a tabela rola para o lado, e a coluna fixa cobre as outras",
    width: 375,
    run: async ({ page, demo }) => {
      const state = findState(demo, INTERACTIVE);
      const scroller = state.locator('[data-slot="table-container"]');
      const scrolled = await scroller.evaluate((element) => {
        element.scrollLeft = element.scrollWidth;
        return element.scrollLeft;
      });
      if (scrolled < 50) throw new Error("a tabela não rolou para o lado.");
      const cell = state.locator("tbody tr").first().locator("td").first();
      const isOnTop = await cell.evaluate((element) => {
        element.scrollIntoView({ block: "center" });
        const { left, top, width, height } = element.getBoundingClientRect();
        const background = getComputedStyle(element).backgroundColor;
        return {
          isVisible:
            document.elementFromPoint(left + width / 2, top + height / 2) ===
            element,
          isOpaque: !/^rgba\(.*, 0\)$|\/ 0|transparent/.test(background),
        };
      });
      await expectEqual(async () => isOnTop, {
        isVisible: true,
        isOpaque: true,
      });
      await checkView({ page, demo });
    },
  },
  {
    name: "clicar na linha abre",
    run: async ({ demo }) => {
      const state = findState(demo, INTERACTIVE);
      await state.getByText("PED-1003").click();
      await expectEqual(() => readOutput(demo, "Linha aberta"), "PED-1003");
    },
  },
  {
    name: "arrastar para copiar um texto não abre a linha",
    run: async ({ page, demo }) => {
      const orders = findState(demo, INTERACTIVE);
      const cell = orders.getByRole("cell", { name: "Bruno Amostra" }).first();
      await cell.scrollIntoViewIfNeeded();
      const box = await cell.boundingBox();
      if (!box) throw new Error("a célula não está na tela.");
      const middle = box.y + box.height / 2;
      await page.mouse.move(box.x + 10, middle);
      await page.mouse.down();
      await page.mouse.move(box.x + 60, middle, { steps: 5 });
      await page.mouse.up();
      await expectEqual(
        () => page.evaluate(() => String(getSelection()).length > 2),
        true,
      );
      await expectEqual(() => readOutput(demo, "Linha aberta"), "");
      await cell.click();
      await expectEqual(() => readOutput(demo, "Linha aberta"), "PED-1003");
    },
  },
  {
    name: "abrir a nota da célula não abre a linha",
    run: async ({ demo }) => {
      const deliveries = findState(demo, DELIVERIES);
      await deliveries.getByText("Ver nota").first().click();
      await expectEqual(
        () => deliveries.getByText("Deixar na portaria.").first().isVisible(),
        true,
      );
      await expectEqual(() => readOutput(demo, "Entrega aberta"), "");
      await deliveries.getByText("ENT-3").click();
      await expectEqual(() => readOutput(demo, "Entrega aberta"), "ENT-3");
    },
  },
  {
    name: "item de menu dentro da célula não abre a linha",
    run: async ({ demo }) => {
      const deliveries = findState(demo, DELIVERIES);
      const code = deliveries.getByRole("cell", { name: "ENT-2", exact: true });
      // Menu próprio do projeto, desenhado dentro da célula.
      await code.evaluate((element) => {
        const item = document.createElement("span");
        item.setAttribute("role", "menuitem");
        item.textContent = "Item";
        element.append(item);
      });
      await deliveries.getByText("Item", { exact: true }).click();
      await expectEqual(() => readOutput(demo, "Entrega aberta"), "");
    },
  },
  {
    name: "carregando, vazio e erro são três estados, e tentar de novo não perde o foco",
    run: async ({ page, demo }) => {
      const loading = findState(demo, "Carregando");
      await expectEqual(
        () => loading.getByRole("status").textContent(),
        "Carregando",
      );
      await expectEqual(() => loading.locator("tbody tr").count(), 3);
      await expectEqual(() => loading.locator('[aria-busy="true"]').count(), 1);
      const empty = findState(demo, "Vazio");
      await expectEqual(
        () => empty.getByRole("status").textContent(),
        "Nenhum pedido neste período.",
      );

      const failed = findState(demo, "Erro sem dado: tente de novo");
      await expectEqual(
        () => failed.getByRole("alert").textContent(),
        "Não foi possível carregar a lista.",
      );
      await expectEqual(() => failed.getByRole("status").count(), 0);
      await failed
        .getByRole("button", { name: "Tentar de novo" })
        .press("Enter");
      await expectEqual(() => failed.locator("tbody tr").count(), 10);
      await expectEqual(
        () => isFocused(failed.locator('[data-slot="data-table"]')),
        true,
      );
      await expectEqual(
        () => readColumn(failed, 1),
        ["PED-1001", "PED-1002", "PED-1003"],
      );
      await expectEqual(() => failed.getByRole("alert").count(), 0);
      await checkView({ page, demo });

      const stale = findState(demo, "Erro ao atualizar: as linhas ficam");
      await expectEqual(() => stale.getByRole("alert").count(), 1);
      await expectEqual(() => stale.locator("tbody tr").count(), 3);
    },
  },
];
