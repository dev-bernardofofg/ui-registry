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
      const readOutputs = async (state: string) =>
        findState(demo, state)
          .locator("tbody td:nth-child(3)")
          .allTextContents();
      await expectEqual(
        () => readOutputs("Data e hora: formatDateTime, isValidDate"),
        [
          "09/03/2026 23:59",
          "10/03/2026 00:00",
          "10/03/2026",
          "2026-03-10T10:00:00",
        ],
      );
      await expectEqual(
        () => readOutputs("Número: formatNumber"),
        ["1.234,5", "0,123", "0"],
      );
      await expectEqual(
        () => readOutputs("CPF ou CNPJ: formatDocument"),
        ["012.345.678-90", "12.ABC.345/01DE-35", "Isento"],
      );
    },
  },
];
