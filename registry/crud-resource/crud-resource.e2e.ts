import type { Locator } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, readOutput } from "../../scripts/e2e.util.ts";

const readNames = (demo: Locator) =>
  demo.locator("li > span").allTextContents();

export const scenarios: IE2eScenario[] = [
  {
    name: "criar atualiza a lista, mesmo com onSuccess na tela",
    run: async ({ demo }) => {
      await expectEqual(() => readNames(demo), ["Ana Souza", "Bia Lima"]);
      await demo.getByRole("button", { name: "Criar Caio Reis" }).click();
      await expectEqual(
        () => readNames(demo),
        ["Ana Souza", "Bia Lima", "Caio Reis"],
      );
      await expectEqual(
        () => readOutput(demo, "onSuccess da tela"),
        "Caio Reis",
      );
    },
  },
  {
    name: "cada filtro tem o próprio cache, e apagar vale para todos",
    width: 375,
    run: async ({ demo }) => {
      const filter = (name: string) =>
        demo.getByRole("button", { name, exact: true }).click();
      await expectEqual(() => readNames(demo), ["Ana Souza", "Bia Lima"]);
      await filter("Bloqueados");
      await expectEqual(() => readNames(demo), ["Bia Lima"]);
      await demo.getByRole("button", { name: "Apagar Bia Lima" }).click();
      await expectEqual(() => readNames(demo), []);
      await filter("Todos");
      await expectEqual(() => readNames(demo), ["Ana Souza"]);
    },
  },
  {
    name: "editar troca o detalhe e a lista",
    run: async ({ demo }) => {
      await expectEqual(() => readNames(demo), ["Ana Souza", "Bia Lima"]);
      await demo.getByRole("button", { name: "Renomear" }).click();
      await expectEqual(() => readOutput(demo, "Detalhe"), {
        id: 1,
        name: "Ana Prado",
        status: "active",
      });
      await expectEqual(() => readNames(demo), ["Ana Prado", "Bia Lima"]);
    },
  },
  {
    name: "apagar o que outra pessoa já apagou diz isso e atualiza a lista",
    run: async ({ demo }) => {
      await expectEqual(() => readNames(demo), ["Ana Souza", "Bia Lima"]);
      await demo.getByRole("button", { name: "Outra pessoa apaga" }).click();
      await expectEqual(() => readNames(demo), ["Ana Souza", "Bia Lima"]);
      await demo.getByRole("button", { name: "Apagar Bia Lima" }).click();
      await expectEqual(
        () => demo.getByRole("alert").allTextContents(),
        ["Este registro não existe mais."],
      );
      await expectEqual(() => readNames(demo), ["Ana Souza"]);
    },
  },
];
