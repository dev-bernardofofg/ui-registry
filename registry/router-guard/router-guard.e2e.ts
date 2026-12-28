import type { Locator } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, readOutput } from "../../scripts/e2e.util.ts";

const click = (demo: Locator, name: string) =>
  demo.getByRole("button", { name, exact: true }).click();
const readUrl = (demo: Locator) => readOutput(demo, "URL");

const PRIVATE_HREF = "/pedidos?page=2#item-9";
const LOGIN_HREF = "/entrar?returnTo=%2Fpedidos%3Fpage%3D2%23item-9";

export const scenarios: IE2eScenario[] = [
  {
    name: "sem sessão vai ao login sem buscar nada, e volta para a página pedida",
    run: async ({ demo }) => {
      await click(demo, "Abrir pedidos");
      await expectEqual(() => readUrl(demo), LOGIN_HREF);
      await expectEqual(() => demo.getByText("Pedidos, só").count(), 0);
      await expectEqual(() => readOutput(demo, "Buscas da rota fechada"), 0);
      await click(demo, "Entrar");
      await demo.getByText("Pedidos, só com sessão.").waitFor();
      await expectEqual(() => readUrl(demo), PRIVATE_HREF);
      // O login não fica no histórico.
      await click(demo, "Voltar");
      await expectEqual(() => readUrl(demo), "/inicio");
    },
  },
  {
    name: "sair na página fechada leva ao login",
    width: 375,
    run: async ({ demo }) => {
      await click(demo, "Abrir pedidos");
      await click(demo, "Entrar");
      await demo.getByText("Pedidos, só com sessão.").waitFor();
      await click(demo, "Sair");
      await expectEqual(() => readUrl(demo), LOGIN_HREF);
      await expectEqual(() => demo.getByText("Pedidos, só").count(), 0);
    },
  },
  {
    name: "endereço de fora no returnTo vai para a página inicial",
    run: async ({ page, demo }) => {
      const address = page.url();
      for (const link of [
        "//site.test",
        "/\\site.test",
        "javascript:alert(1)",
        "https://site.test/pedidos",
      ]) {
        await click(demo, `Login com ${link}`);
        await click(demo, "Entrar");
        await expectEqual(() => readUrl(demo), "/inicio");
        await expectEqual(async () => page.url(), address);
      }
    },
  },
];
