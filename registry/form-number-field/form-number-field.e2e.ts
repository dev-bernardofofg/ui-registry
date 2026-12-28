import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import {
  expectEqual,
  findState,
  isFocused,
  pasteText,
  readOutput,
} from "../../scripts/e2e.util.ts";

export const scenarios: IE2eScenario[] = [
  {
    name: "campo vazio guarda null, e não 0",
    run: async ({ demo }) => {
      const quantity = demo.getByLabel("Quantidade");
      await quantity.pressSequentially("7");
      await expectEqual(() => readOutput(demo), {
        quantity: 7,
        discount: null,
      });
      await quantity.press("Backspace");
      await expectEqual(() => readOutput(demo), {
        quantity: null,
        discount: null,
      });
    },
  },
  {
    name: "vírgula e ponto viram casa decimal",
    run: async ({ demo }) => {
      const discount = demo.getByLabel("Desconto");
      await discount.pressSequentially("12.5");
      await expectEqual(() => discount.inputValue(), "12,5");
      await discount.fill("");
      await discount.pressSequentially("7,25");
      await expectEqual(() => readOutput(demo), {
        quantity: null,
        discount: 7.25,
      });
    },
  },
  {
    name: "recusa letra e casa a mais, sem mover o cursor",
    run: async ({ page, demo }) => {
      const discount = demo.getByLabel("Desconto");
      await discount.pressSequentially("1e2,345");
      await expectEqual(() => discount.inputValue(), "12,34");
      await discount.press("Home");
      await page.keyboard.type("x9");
      await expectEqual(() => discount.inputValue(), "912,34");
    },
  },
  {
    name: "sair do campo arruma o texto",
    run: async ({ demo }) => {
      const discount = demo.getByLabel("Desconto");
      await discount.pressSequentially("007,");
      await discount.blur();
      await expectEqual(() => discount.inputValue(), "7");
    },
  },
  {
    name: "rolagem do mouse não muda o valor",
    run: async ({ page, demo }) => {
      const capacity = demo.getByLabel("Capacidade");
      await capacity.click();
      await page.mouse.wheel(0, 300);
      await expectEqual(() => capacity.inputValue(), "1250");
    },
  },
  {
    name: "colar lê o número inteiro",
    run: async ({ demo }) => {
      const discount = demo.getByLabel("Desconto");
      await pasteText(discount, "12,5%");
      await expectEqual(() => discount.inputValue(), "12,5");
      await pasteText(discount, "1.234,56");
      await expectEqual(() => discount.inputValue(), "1234,56");
      await pasteText(discount, "2 mil");
      await expectEqual(() => discount.inputValue(), "1234,56");
    },
  },
  {
    name: "setas param no mínimo e no máximo",
    run: async ({ demo }) => {
      const quantity = demo.getByLabel("Quantidade");
      await quantity.press("ArrowDown");
      await expectEqual(() => quantity.inputValue(), "1");
      await quantity.fill("10");
      await quantity.press("ArrowUp");
      await expectEqual(() => quantity.inputValue(), "10");
      // Shift com seta seleciona texto.
      await quantity.press("Shift+ArrowDown");
      await quantity.press("Control+ArrowDown");
      await quantity.press("ArrowDown");
      await expectEqual(() => quantity.inputValue(), "9");
    },
  },
  {
    name: "negativo só com min negativo",
    run: async ({ demo }) => {
      const temperature = demo.getByLabel("Temperatura mínima");
      await temperature.fill("");
      await temperature.pressSequentially("-12");
      await expectEqual(() => temperature.inputValue(), "-12");
      const stock = demo.getByLabel("Estoque");
      await stock.pressSequentially("-12");
      await expectEqual(() => stock.inputValue(), "12");
    },
  },
  {
    name: "envio com erro leva o foco ao campo e anuncia a mensagem",
    width: 375,
    run: async ({ demo }) => {
      const quantity = demo.getByLabel("Quantidade");
      const submit = demo.getByRole("button", { name: "Enviar" });
      await submit.click();
      await expectEqual(() => isFocused(quantity), true);
      await expectEqual(() => quantity.getAttribute("aria-invalid"), "true");
      await expectEqual(
        () => demo.getByRole("alert").filter({ hasText: "quantidade" }).count(),
        1,
      );
      await quantity.pressSequentially("3");
      await quantity.press("Enter");
      await expectEqual(() => readOutput(demo, "Enviado"), {
        quantity: 3,
        discount: null,
      });
    },
  },
  {
    name: "reset limpa o que estava pela metade",
    run: async ({ demo }) => {
      const discount = demo.getByLabel("Desconto");
      await discount.pressSequentially("5,");
      await demo.getByRole("button", { name: "Limpar" }).click();
      await expectEqual(() => discount.inputValue(), "");
    },
  },
  {
    name: "Enter arruma o que estava pela metade, sem sair do campo",
    run: async ({ demo }) => {
      await demo.getByLabel("Quantidade").fill("3");
      const discount = demo.getByLabel("Desconto");
      await discount.pressSequentially("5,");
      await discount.press("Enter");
      await expectEqual(() => discount.inputValue(), "5");
      await expectEqual(() => isFocused(discount), true);
    },
  },
  {
    name: "unidade entra na descrição do campo",
    run: async ({ demo }) => {
      const weight = findState(demo, "Com unidade e casa decimal").getByRole(
        "textbox",
      );
      const describedBy = await weight.getAttribute("aria-describedby");
      await expectEqual(
        () => demo.locator(`[id="${describedBy}"]`).textContent(),
        "kg",
      );
    },
  },
];
