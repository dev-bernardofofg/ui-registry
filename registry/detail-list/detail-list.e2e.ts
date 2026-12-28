import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, findState } from "../../scripts/e2e.util.ts";

export const scenarios: IE2eScenario[] = [
  {
    name: "zero e não aparecem como dado, na ordem dos itens",
    run: async ({ demo }) => {
      const state = findState(demo, "Preenchido, com zero e não");
      await expectEqual(
        () => state.locator("dl dd").allTextContents(),
        [
          "Marina Teste",
          "111.444.777-35",
          "R$\u00a00,00",
          "0",
          "Não",
          "10/03/2026",
          "Ativo",
        ],
      );
      await expectEqual(() => state.locator("dl dt").count(), 7);
    },
  },
  {
    name: "vazio tem traço na tela e texto para o leitor de tela",
    run: async ({ demo }) => {
      const values = findState(demo, "Vazio").locator("dd");
      await expectEqual(() => values.count(), 3);
      for (const value of await values.all()) {
        await expectEqual(
          () => value.locator('[aria-hidden="true"]').textContent(),
          "—",
        );
        await expectEqual(
          () => value.locator(".sr-only").textContent(),
          "Não informado",
        );
      }
    },
  },
  {
    name: "valor longo quebra dentro da coluna",
    width: 375,
    run: async ({ demo }) => {
      const list = findState(demo, "Valor longo, sem espaço").locator("dl");
      await expectEqual(
        () => list.evaluate((node) => node.scrollWidth - node.clientWidth),
        0,
      );
      const isWrapped = () =>
        list
          .locator("dd")
          .first()
          .evaluate((node) => node.scrollWidth <= node.clientWidth);
      await expectEqual(isWrapped, true);
    },
  },
];
