import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, findState } from "../../scripts/e2e.util.ts";

const UNKNOWN = "Status desconhecido";

export const scenarios: IE2eScenario[] = [
  {
    name: "cada status tem texto e ícone próprio",
    run: async ({ demo }) => {
      const badges = findState(demo, "Um status por tom").getByRole("listitem");
      await expectEqual(
        () => badges.allTextContents(),
        ["Rascunho", "Em processamento", "Pago", "Vencido", "Cancelado"],
      );
      const icons = await badges
        .locator("svg")
        .evaluateAll((elements) => elements.map(({ innerHTML }) => innerHTML));
      await expectEqual(async () => new Set(icons).size, icons.length);
      await expectEqual(async () => icons.length, 5);
    },
  },
  {
    name: "status desconhecido, vazio ou com nome de método não quebra a tela",
    width: 375,
    run: async ({ demo }) => {
      const titles = [
        "Status novo da API, que o front não conhece",
        "Sem status",
        "Nome que todo objeto tem",
      ];
      for (const title of titles) {
        const badge = findState(demo, title).locator('[data-slot="badge"]');
        await expectEqual(() => badge.textContent(), UNKNOWN);
      }
    },
  },
];
