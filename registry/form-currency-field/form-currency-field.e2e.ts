import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, pasteText } from "../../scripts/e2e.util.ts";

export const scenarios: IE2eScenario[] = [
  {
    name: "digitação entra pela direita, e apagar volta a vazio",
    run: async ({ demo }) => {
      const price = demo.getByLabel("Preço");
      await price.pressSequentially("50");
      await expectEqual(() => price.inputValue(), "R$\u00a00,50");
      await price.press("Backspace");
      await price.press("Backspace");
      await expectEqual(() => price.inputValue(), "");
    },
  },
  {
    name: "colar lê o valor em reais",
    run: async ({ demo }) => {
      const price = demo.getByLabel("Preço");
      await pasteText(price, "1.234");
      await expectEqual(() => price.inputValue(), "R$\u00a01.234,00");
      await pasteText(price, "1,234");
      await expectEqual(() => price.inputValue(), "R$\u00a01.234,00");
    },
  },
];
