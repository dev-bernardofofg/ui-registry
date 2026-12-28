import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, isFocused, readOutput } from "../../scripts/e2e.util.ts";

export const scenarios: IE2eScenario[] = [
  {
    name: "guarda com máscara e envia sem",
    run: async ({ demo }) => {
      await demo.getByLabel("CPF ou CNPJ").pressSequentially("12abc34501de35");
      await demo.getByLabel("CEP").pressSequentially("01310100");
      await demo.getByLabel("Limite de crédito").pressSequentially("150000");
      await expectEqual(() => readOutput(demo), {
        document: "12.ABC.345/01DE-35",
        phone: "",
        cep: "01310-100",
        limit: 1500,
      });
      await demo.getByRole("button", { name: "Enviar" }).click();
      await expectEqual(() => readOutput(demo, "Enviado"), {
        document: "12ABC34501DE35",
        phone: "",
        cep: "01310100",
        limit: 1500,
      });
    },
  },
  {
    name: "vazio pede o dado, e o opcional fica quieto",
    run: async ({ demo }) => {
      await demo.getByRole("button", { name: "Enviar" }).click();
      await expectEqual(
        () => demo.getByRole("alert").allTextContents(),
        [
          "Informe o CPF ou CNPJ",
          "Informe o CEP",
          "Informe o limite de crédito",
        ],
      );
      await expectEqual(() => isFocused(demo.getByLabel("CPF ou CNPJ")), true);
    },
  },
  {
    name: "opcional pela metade acusa em português",
    run: async ({ demo }) => {
      await demo.getByLabel("Telefone (opcional)").pressSequentially("8190");
      await demo.getByRole("button", { name: "Enviar" }).click();
      await expectEqual(
        () =>
          demo
            .getByRole("alert")
            .filter({ hasText: "Telefone inválido" })
            .count(),
        1,
      );
    },
  },
];
