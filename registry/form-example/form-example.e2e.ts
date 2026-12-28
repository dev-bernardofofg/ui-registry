import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, isFocused } from "../../scripts/e2e.util.ts";

export const scenarios: IE2eScenario[] = [
  {
    name: "envio vazio mostra os erros e leva o foco ao primeiro campo",
    width: 375,
    run: async ({ demo }) => {
      await demo.getByRole("button", { name: "Salvar cliente" }).click();
      await expectEqual(() => demo.getByRole("alert").count(), 4);
      await expectEqual(() => isFocused(demo.getByLabel("Nome")), true);
    },
  },
  {
    name: "envio certo mostra o resumo e limpa o formulário",
    run: async ({ page, demo }) => {
      await demo.getByLabel("Nome").fill("Ana Souza");
      await demo.getByLabel("CPF ou CNPJ").pressSequentially("11144477735");
      await demo.getByLabel("Telefone").pressSequentially("81900001234");
      await demo.getByRole("combobox").click();
      await page.getByRole("option", { name: "Mensagem" }).click();
      const save = demo.getByRole("button", { name: "Salvar cliente" });
      await save.click();
      await demo.getByText("Cliente salvo").waitFor();
      await demo.getByText("(81) 90000-1234").waitFor();
      await expectEqual(() => demo.getByLabel("Nome").inputValue(), "");
      await expectEqual(() => isFocused(save), true);
    },
  },
];
