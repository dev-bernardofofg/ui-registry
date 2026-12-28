import { readFile } from "node:fs/promises";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, readOutput } from "../../scripts/e2e.util.ts";

export const scenarios: IE2eScenario[] = [
  {
    name: "o arquivo tem BOM, ponto e vírgula, acento, vírgula decimal e as 135 linhas",
    run: async ({ page, demo }) => {
      const waiting = page.waitForEvent("download");
      await demo.getByRole("button", { name: "Baixar CSV" }).click();
      const download = await waiting;
      await expectEqual(
        async () => download.suggestedFilename(),
        "pedidos.csv",
      );
      const content = await readFile(await download.path());
      await expectEqual(
        async () => [...content.subarray(0, 3)],
        [0xef, 0xbb, 0xbf],
      );
      const lines = content.toString("utf8").slice(1).split("\r\n");
      await expectEqual(async () => lines.length, 136);
      await expectEqual(
        async () => lines.slice(0, 3),
        [
          "Pedido;Cliente;Situação;Data;Total",
          "PED-1001;Zélia Exemplo;Pago;01/01/2026;137,35",
          "PED-1002;Ágata Modelo;Pendente;06/02/2026;4395,2",
        ],
      );
      await expectEqual(() => page.locator("a[download]").count(), 0);
    },
  },
  {
    name: "fórmula é neutralizada, e número negativo fica como está",
    run: async ({ demo }) => {
      await expectEqual(
        () => readOutput(demo, "CSV"),
        [
          "Observação",
          "'=1+1",
          "-15,25",
          "-",
          '"Loja ""Azul""; matriz"',
          '"Duas\nlinhas"',
        ].join("\r\n"),
      );
    },
  },
];
