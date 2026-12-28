import type { Locator } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, readOutput } from "../../scripts/e2e.util.ts";

const click = (demo: Locator, name: string) =>
  demo.getByRole("button", { name, exact: true }).click();

async function readAccess(demo: Locator) {
  const [menu, button, denied, loading, route] = await Promise.all([
    demo.getByRole("navigation").getByRole("button").allTextContents(),
    demo.getByRole("button", { name: "Cancelar pedido" }).count(),
    demo.getByText("Sem permissão").count(),
    demo.getByTestId("loading").count(),
    readOutput(demo, "Rota de relatórios"),
  ]);
  return { menu, button, denied, loading, route };
}

export const scenarios: IE2eScenario[] = [
  {
    name: "a mesma regra vale no menu, no botão e na rota",
    width: 375,
    run: async ({ demo }) => {
      await click(demo, "Entrar como vendas");
      await expectEqual(() => readAccess(demo), {
        menu: ["Pedidos"],
        button: 0,
        denied: 1,
        loading: 0,
        route: "denied",
      });
      await click(demo, "Entrar como gerência");
      await expectEqual(() => readAccess(demo), {
        menu: ["Pedidos", "Relatórios"],
        button: 1,
        denied: 0,
        loading: 0,
        route: "allowed",
      });
      await click(demo, "Sair");
      await expectEqual(() => readAccess(demo), {
        menu: [],
        button: 0,
        denied: 1,
        loading: 0,
        route: "denied",
      });
    },
  },
  {
    name: "carregando não mostra sem permissão, nem o botão",
    run: async ({ demo }) => {
      await click(demo, "Deixar carregando");
      await expectEqual(() => readAccess(demo), {
        menu: [],
        button: 0,
        denied: 0,
        loading: 1,
        route: "loading",
      });
    },
  },
];
