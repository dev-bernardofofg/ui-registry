import type { Locator } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, findState } from "../../scripts/e2e.util.ts";

const readCard = (demo: Locator, title: string) =>
  findState(demo, title).locator('[data-slot="card-content"]').textContent();

export const scenarios: IE2eScenario[] = [
  {
    name: "sem dado, carregando e erro não aparecem como zero",
    run: async ({ demo }) => {
      const expected = {
        "Sem dado": "—Sem dado",
        Carregando: "Carregando",
        "Erro, sem dado": "—Sem dadoNão foi possível carregar",
      };
      for (const [title, text] of Object.entries(expected)) {
        await expectEqual(() => readCard(demo, title), text);
      }
      const loading = findState(demo, "Carregando");
      await expectEqual(
        () => loading.locator('[data-slot="skeleton"]').count(),
        1,
      );
      await expectEqual(() => loading.locator('[aria-busy="true"]').count(), 1);
    },
  },
  {
    name: "zero é dado",
    run: async ({ demo }) => {
      await expectEqual(
        () => readCard(demo, "Zero, que é dado"),
        "R$\u00a00,00Caiu 100%, o que é bom",
      );
    },
  },
  {
    name: "tendência diz subida ou queda, e se é bom ou ruim, em texto",
    run: async ({ demo }) => {
      await expectEqual(
        () => readCard(demo, "Subir é bom"),
        "R$\u00a048.250,90Subiu 12,5% em relação a outubro, o que é bom",
      );
      await expectEqual(
        () => readCard(demo, "Subir é ruim"),
        "37Subiu 8% em relação a outubro, o que é ruim",
      );
      await expectEqual(
        () => readCard(demo, "Sem período anterior"),
        "12Sem comparação",
      );
      await expectEqual(
        () => readCard(demo, "Variação que some no arredondamento"),
        "3%Sem variação",
      );
    },
  },
  {
    name: "ruim tem ícone próprio, e não só a cor",
    run: async ({ demo }) => {
      const countAlerts = (title: string) =>
        findState(demo, title).locator("svg.lucide-triangle-alert").count();
      await expectEqual(() => countAlerts("Subir é ruim"), 1);
      await expectEqual(() => countAlerts("Subir é bom"), 0);
      await expectEqual(() => countAlerts("Sem período anterior"), 0);
    },
  },
  {
    name: "erro ao atualizar mantém o dado, e valor longo quebra no celular",
    width: 375,
    run: async ({ demo }) => {
      await expectEqual(
        () => readCard(demo, "Erro ao atualizar, com dado"),
        "R$\u00a048.250,90Não foi possível atualizar",
      );
      const card = findState(demo, "Valor longo").locator('[data-slot="card"]');
      await expectEqual(
        () => card.evaluate((node) => node.scrollWidth <= node.clientWidth),
        true,
      );
    },
  },
];
