import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, findState } from "../../scripts/e2e.util.ts";

export const scenarios: IE2eScenario[] = [
  {
    name: "formata e valida no navegador",
    run: async ({ demo }) => {
      const readRow = (state: string, description: string) =>
        findState(demo, state)
          .getByRole("row")
          .filter({ hasText: description })
          .getByRole("cell")
          .allTextContents();
      await expectEqual(
        () => readRow("CEP: formatCep, isValidCep", "Válido"),
        ["Válido", '"01310100"', "01310-100", "Sim"],
      );
      await expectEqual(
        () => readRow("Data: formatDate, isValidDate", "Instante em UTC"),
        [
          "Instante em UTC, dia de São Paulo",
          '"2026-03-10T02:00:00Z"',
          "09/03/2026",
          "Sim",
        ],
      );
    },
  },
];
