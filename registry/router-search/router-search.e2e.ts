import type { Locator } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, readOutput } from "../../scripts/e2e.util.ts";

const click = (demo: Locator, name: string) =>
  demo.getByRole("button", { name, exact: true }).click();
const readUrl = (demo: Locator) => readOutput(demo, "URL");
const readHistory = (demo: Locator) =>
  readOutput(demo, "Registros no histórico");

export const scenarios: IE2eScenario[] = [
  {
    name: "parâmetro inválido não derruba a rota nem o outro filtro",
    run: async ({ demo }) => {
      await expectEqual(() => readOutput(demo, "Search lido"), {
        q: "",
        page: 1,
        status: "late",
        utm_source: "email",
      });
    },
  },
  {
    name: "digitar não enche o histórico, paginar enche, e Voltar refaz a tela",
    width: 375,
    run: async ({ demo }) => {
      const input = demo.getByLabel("Buscar pedidos");
      for (const text of ["a", "an", "ana"]) {
        await input.fill(text);
        await input.press("Enter");
        await expectEqual(
          () => readUrl(demo),
          `/pedidos/1048?status=late&utm_source=email&q=${text}`,
        );
      }
      await expectEqual(() => readHistory(demo), 1);

      await click(demo, "Próxima página");
      await click(demo, "Próxima página");
      await expectEqual(
        () => readUrl(demo),
        "/pedidos/1048?status=late&utm_source=email&q=ana&page=3",
      );
      await expectEqual(() => readHistory(demo), 3);

      await click(demo, "Voltar");
      await expectEqual(
        async () => (await readOutput(demo, "Search lido")).page,
        2,
      );
      await click(demo, "Voltar");
      await expectEqual(
        async () => (await readOutput(demo, "Search lido")).page,
        1,
      );
      await expectEqual(() => input.inputValue(), "ana");
    },
  },
  {
    name: "filtro e busca voltam à página 1, e a rota filha continua aberta",
    run: async ({ demo }) => {
      await click(demo, "Próxima página");
      await click(demo, "Pagos");
      await expectEqual(
        () => readUrl(demo),
        "/pedidos/1048?status=paid&utm_source=email",
      );
      await click(demo, "Próxima página");
      await click(demo, "Todos");
      await expectEqual(() => readUrl(demo), "/pedidos/1048?utm_source=email");
      await click(demo, "Próxima página");
      const input = demo.getByLabel("Buscar pedidos");
      await input.fill("123");
      await expectEqual(
        async () => {
          const { page, q } = await readOutput(demo, "Search lido");
          return { page, q };
        },
        { page: 1, q: "123" },
      );
      await demo.getByText("Pedido 1048 aberto").waitFor();
      // A primeira tela e as três trocas de página. Filtro e busca substituem.
      await expectEqual(() => readHistory(demo), 4);

      // Voltar para antes da busca atualiza o campo.
      await click(demo, "Voltar");
      await expectEqual(() => input.inputValue(), "");
    },
  },
];
