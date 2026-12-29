import { readFile } from "node:fs/promises";

import type { Locator, Page } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import { expectEqual, findState, readOutput } from "../../scripts/e2e.util.ts";

const MAIN = "Cada tipo de coluna, e o CSV da mesma lista";
const DIRTY = "Dado sujo da API: aparece, e não derruba a tela";
const TIME_ZONES = ["America/Sao_Paulo", "Asia/Tokyo", "America/Los_Angeles"];
const NBSP = "\u00a0";
const BOM = "\uFEFF";

const HEADERS =
  "Venda;Cliente - Nome;Cliente - CPF ou CNPJ;Telefone;Quantidade;Total;Taxa;Líquido;Vencimento;Criada em;Situação";
const FILE_LINES = [
  HEADERS,
  "VEN-1;Zélia Exemplo;012.345.678-90;(81) 90000-1234;1200;1234,5;9,9;1224,6;10/03/2026;09/03/2026 22:00;Aguardando",
  "VEN-2;Ágata Modelo;012.345.678-90;(81) 3000-0000;2,5;1,01;0,05;0,95;31/01/2026;09/03/2026 20:00;Pago",
  'VEN-3;"Loja Amostra; matriz";12.ABC.345/01DE-35;(11) 90000-1234;30;-12,5;1000;-1012,5;31/12/2025;08/03/2026 23:59;Cancelado',
  "VEN-4;;;;0;20;;20;;10/03/2026 00:30;",
];

const readRow = (state: Locator, position: number) =>
  state.locator("tbody tr").nth(position).locator("td").allTextContents();
const readCodes = (state: Locator) =>
  state.locator("tbody tr td:first-child").allTextContents();

async function download(page: Page, demo: Locator, button: string) {
  const waiting = page.waitForEvent("download");
  await demo.getByRole("button", { name: button }).click();
  const file = await waiting;
  const content = await readFile(await file.path());
  return { name: file.suggestedFilename(), content };
}

export const scenarios: IE2eScenario[] = [
  ...TIME_ZONES.map((timeZone): IE2eScenario => ({
    name: `com o navegador em ${timeZone}, tela e arquivo dizem o mesmo`,
    timeZone,
    run: async ({ page, demo }) => {
      const state = findState(demo, MAIN);
      await expectEqual(
        () => readRow(state, 0),
        [
          "VEN-1",
          "Zélia Exemplo",
          "012.345.678-90",
          "(81) 90000-1234",
          "1.200",
          `R$${NBSP}1.234,50`,
          `R$${NBSP}9,90`,
          `R$${NBSP}1.224,60`,
          "10/03/2026",
          "09/03/2026 22:00",
          "Aguardando",
        ],
      );
      await expectEqual(
        async () => (await readRow(state, 1)).slice(5, 8),
        [`R$${NBSP}1,01`, `R$${NBSP}0,05`, `R$${NBSP}0,95`],
      );
      await expectEqual(
        () => readRow(state, 3),
        [
          "VEN-4",
          "",
          "",
          "",
          "0",
          `R$${NBSP}20,00`,
          "",
          `R$${NBSP}20,00`,
          "",
          "10/03/2026 00:30",
          "",
        ],
      );
      const { name, content } = await download(page, demo, "Baixar tudo");
      await expectEqual(async () => name, "vendas.csv");
      await expectEqual(
        async () => content.toString("hex"),
        Buffer.from(BOM + FILE_LINES.join("\r\n")).toString("hex"),
      );
    },
  })),
  {
    name: "cada tipo ordena pelo valor: fuso misturado, centavos, documento e rótulo",
    run: async ({ demo }) => {
      const state = findState(demo, MAIN);
      const orders: Record<string, string[]> = {
        "CPF ou CNPJ": ["VEN-4", "VEN-3", "VEN-1", "VEN-2"],
        Telefone: ["VEN-4", "VEN-2", "VEN-3", "VEN-1"],
        Quantidade: ["VEN-4", "VEN-2", "VEN-3", "VEN-1"],
        Total: ["VEN-3", "VEN-2", "VEN-4", "VEN-1"],
        Taxa: ["VEN-4", "VEN-2", "VEN-1", "VEN-3"],
        Líquido: ["VEN-3", "VEN-2", "VEN-4", "VEN-1"],
        Vencimento: ["VEN-4", "VEN-3", "VEN-2", "VEN-1"],
        "Criada em": ["VEN-3", "VEN-2", "VEN-1", "VEN-4"],
        Situação: ["VEN-4", "VEN-1", "VEN-3", "VEN-2"],
      };
      for (const [header, codes] of Object.entries(orders)) {
        const button = state.getByRole("button", { name: header, exact: true });
        await button.click();
        await expectEqual(() => readCodes(state), codes);
        await button.click();
        const [first = ""] = await readCodes(state);
        // VEN-1 e VEN-2 têm o mesmo CPF: empate mantém a ordem da lista.
        if (header !== "CPF ou CNPJ") {
          await expectEqual(async () => first, codes[codes.length - 1]);
        }
      }
    },
  },
  {
    name: "coluna escondida vai no arquivo, e hiddenColumnIds a tira",
    run: async ({ page, demo }) => {
      const state = findState(demo, MAIN);
      await demo.getByRole("button", { name: "Esconder documento" }).click();
      await expectEqual(
        () => state.getByRole("button", { name: "CPF ou CNPJ" }).count(),
        0,
      );
      const all = await download(page, demo, "Baixar tudo");
      await expectEqual(
        async () => all.content.toString("utf8").split("\r\n")[0],
        BOM + HEADERS,
      );
      const visible = await download(page, demo, "Baixar colunas visíveis");
      const text = visible.content.toString("utf8");
      await expectEqual(
        async () => text.split("\r\n")[0],
        BOM + HEADERS.replace("Cliente - CPF ou CNPJ;", ""),
      );
      await expectEqual(async () => text.includes("012.345.678-90"), false);
    },
  },
  {
    name: "dado sujo aparece na tela e no arquivo, sem derrubar a tabela",
    run: async ({ demo }) => {
      const state = findState(demo, DIRTY);
      await expectEqual(
        () => readRow(state, 0),
        [
          "VEN-9",
          "Teste Fictício",
          "Inválido: 1234567890",
          "+51987654321",
          "Inválido: 3",
          "Inválido: 1234.5",
          "Inválido: 990",
          `R$${NBSP}1.224,60`,
          "Inválido: 2026-02-30",
          "Inválido: 2026-03-10T10:00:00",
          "Status desconhecido",
        ],
      );
      await expectEqual(
        async () => (await readOutput(demo, "CSV")).split("\r\n")[1],
        "VEN-9;Teste Fictício;Inválido: 1234567890;+51987654321;Inválido: 3;Inválido: 1234.5;Inválido: 990;1224,6;Inválido: 2026-02-30;Inválido: 2026-03-10T10:00:00;Status desconhecido: refunded",
      );
    },
  },
  {
    name: "no celular, a coluna fixa cobre as outras na rolagem lateral",
    width: 375,
    run: async ({ page, demo }) => {
      const state = findState(demo, MAIN);
      const scroller = state.locator('[data-slot="table-container"]');
      const scrolled = await scroller.evaluate((element) => {
        element.scrollLeft = 400;
        return element.scrollLeft;
      });
      if (scrolled < 200) throw new Error("a tabela não rolou para o lado.");
      const cell = state.locator("tbody tr").first().locator("td").first();
      await expectEqual(
        () =>
          cell.evaluate((element) => {
            element.scrollIntoView({ block: "center" });
            const { left, top, width, height } =
              element.getBoundingClientRect();
            const middle = top + height / 2;
            return (
              document.elementFromPoint(left + width / 2, middle) === element
            );
          }),
        true,
      );
      await checkView({ page, demo });
    },
  },
];
