import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import {
  expectEqual,
  findState,
  isFocused,
  pasteText,
} from "../../scripts/e2e.util.ts";

export const scenarios: IE2eScenario[] = [
  {
    name: "máscara pontua a cada tecla e mantém o cursor no meio",
    run: async ({ page, demo }) => {
      const cpf = demo.getByLabel("CPF", { exact: true });
      await expectEqual(() => cpf.inputValue(), "111.444.777-35");
      await cpf.fill("");
      await cpf.pressSequentially("1114447");
      await expectEqual(() => cpf.inputValue(), "111.444.7");
      await cpf.press("Home");
      await page.keyboard.type("99");
      await expectEqual(() => cpf.inputValue(), "991.114.447");
    },
  },
  {
    name: "dígito a mais não é cortado",
    run: async ({ demo }) => {
      const phone = demo.getByLabel("Telefone");
      await phone.pressSequentially("819000012345");
      await expectEqual(() => phone.inputValue(), "(81) 90000-12345");
    },
  },
  {
    name: "colar texto com pontuação",
    run: async ({ demo }) => {
      const document = demo.getByLabel("CPF ou CNPJ");
      await pasteText(document, "12.abc.345/01de-35");
      await expectEqual(() => document.inputValue(), "12.ABC.345/01DE-35");
    },
  },
  {
    name: "campo com erro anuncia a mensagem, e clicar no rótulo dá foco",
    run: async ({ demo }) => {
      const state = findState(demo, "Com erro");
      const email = state.getByRole("textbox");
      const errorId = await state.getByRole("alert").getAttribute("id");
      await expectEqual(() => email.getAttribute("aria-describedby"), errorId);
      await state.getByText("E-mail", { exact: true }).click();
      await expectEqual(() => isFocused(email), true);
    },
  },
];
