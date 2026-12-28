import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, isFocused, readOutput } from "../../scripts/e2e.util.ts";

export const scenarios: IE2eScenario[] = [
  {
    name: "11 dígitos que servem para os dois pedem a escolha da pessoa",
    run: async ({ page, demo }) => {
      const key = demo.getByLabel("Chave Pix");
      await key.fill("81900001284");
      await expectEqual(
        () => readOutput(demo, "Tipos possíveis"),
        ["cpf", "phone"],
      );
      await expectEqual(
        () => demo.locator('[data-demo-output="Chave"]').count(),
        0,
      );
      await demo.getByLabel("Esta chave é").click();
      const option = page.getByRole("option", { name: "Celular" });
      await option.hover();
      await expectEqual(() => isFocused(option), true);
      await option.click();
      await expectEqual(() => readOutput(demo, "Chave"), {
        tela: "(81) 90000-1284",
        api: "+5581900001284",
      });
    },
  },
  {
    name: "a pontuação resolve a dúvida",
    run: async ({ demo }) => {
      const key = demo.getByLabel("Chave Pix");
      await key.fill("819.000.012-84");
      await expectEqual(() => readOutput(demo, "Chave"), {
        tela: "819.000.012-84",
        api: "81900001284",
      });
      await key.fill("(81) 90000-1284");
      await expectEqual(() => readOutput(demo, "Chave"), {
        tela: "(81) 90000-1284",
        api: "+5581900001284",
      });
    },
  },
  {
    name: "CNPJ com letras e chave que não existe",
    run: async ({ demo }) => {
      const key = demo.getByLabel("Chave Pix");
      await key.fill("12abc34501de35");
      await expectEqual(() => readOutput(demo, "Chave"), {
        tela: "12.ABC.345/01DE-35",
        api: "12ABC34501DE35",
      });
      await key.fill("8130000000");
      await expectEqual(() => readOutput(demo, "Tipos possíveis"), []);
    },
  },
];
