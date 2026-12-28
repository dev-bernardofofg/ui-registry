import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, readOutput } from "../../scripts/e2e.util.ts";

export const scenarios: IE2eScenario[] = [
  {
    name: "404 não é refeito, 503 é, e cada falha avisa uma vez",
    run: async ({ demo }) => {
      await demo.getByRole("button", { name: "erro 404" }).click();
      await expectEqual(
        () => readOutput(demo, "Erros"),
        [{ id: 1, source: "query", message: "Falhou com 404" }],
      );
      await expectEqual(() => readOutput(demo, "Chamadas com 404"), 1);

      await demo.getByRole("button", { name: "erro 503" }).click();
      await expectEqual(
        () => readOutput(demo, "Erros"),
        [
          { id: 1, source: "query", message: "Falhou com 404" },
          { id: 2, source: "query", message: "Falhou com 503" },
        ],
      );
      await expectEqual(() => readOutput(demo, "Chamadas com 503"), 3);
    },
  },
  {
    name: "onError da mutation não desliga o global",
    run: async ({ demo }) => {
      const save = demo.getByRole("button", { name: "Salvar com erro" });
      await save.click();
      await expectEqual(
        () => readOutput(demo, "Erros"),
        [{ id: 1, source: "mutation", message: "Falhou ao salvar" }],
      );
      await expectEqual(() => readOutput(demo, "onError da mutation"), 1);
    },
  },
];
