import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, readOutput } from "../../scripts/e2e.util.ts";

export const scenarios: IE2eScenario[] = [
  {
    name: "a sobra da divisão não some",
    run: async ({ demo }) => {
      await expectEqual(
        () => readOutput(demo, "Parcelas"),
        ["R$\u00a033,34", "R$\u00a033,33", "R$\u00a033,33"],
      );
      await expectEqual(() => readOutput(demo, "Soma em centavos"), 10000);
    },
  },
  {
    name: "valor digitado vira centavo exato",
    run: async ({ demo }) => {
      await demo.getByLabel("Total").fill("");
      await demo.getByLabel("Total").pressSequentially("829");
      await demo.getByLabel("Parcelas").fill("2");
      await expectEqual(
        () => readOutput(demo, "Parcelas"),
        ["R$\u00a04,15", "R$\u00a04,14"],
      );
      await expectEqual(() => readOutput(demo, "Soma em centavos"), 829);
    },
  },
  {
    name: "1.005 dá 101 no navegador",
    run: async ({ demo }) => {
      const row = demo.getByRole("row").filter({ hasText: "toCents(1.005)" });
      await expectEqual(
        () => row.getByRole("cell").allTextContents(),
        ["toCents(1.005)", "100.49999999999999", "101"],
      );
    },
  },
];
