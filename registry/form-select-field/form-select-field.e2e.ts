import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, findState, isFocused } from "../../scripts/e2e.util.ts";

// O erro volta depois do reset(), quando a validação termina.
const LATE_VALIDATION_MS = 200;

export const scenarios: IE2eScenario[] = [
  {
    name: "escolhe pelo teclado e devolve o foco",
    run: async ({ page, demo }) => {
      const state = findState(demo, "Vazio, com placeholder").getByRole(
        "combobox",
      );
      await expectEqual(() => state.textContent(), "Selecione");
      await state.focus();
      await page.keyboard.press("Enter");
      const bahia = page.getByRole("option", { name: "Bahia" });
      await expectEqual(() => isFocused(bahia), true);
      await page.keyboard.type("Pern");
      const pernambuco = page.getByRole("option", { name: "Pernambuco" });
      await expectEqual(() => isFocused(pernambuco), true);
      await page.keyboard.press("Enter");
      await expectEqual(() => state.textContent(), "Pernambuco");
      await expectEqual(() => isFocused(state), true);
    },
  },
  {
    name: "envio com erro foca a lista, e limpar não traz o erro de volta",
    run: async ({ page, demo }) => {
      const form = findState(
        demo,
        "Interativo: envie vazio para ver o erro. Nada sai do navegador.",
      );
      const state = form.getByRole("combobox");
      const submit = form.getByRole("button", { name: "Enviar" });
      await submit.click();
      await expectEqual(() => form.getByRole("alert").count(), 1);
      await expectEqual(() => isFocused(state), true);
      await state.click();
      await page.getByRole("option", { name: "Bahia" }).click();
      await submit.click();
      await expectEqual(
        () => form.locator('[data-demo-output="Enviado"]').count(),
        1,
      );
      await form.getByRole("button", { name: "Limpar" }).click();
      await page.waitForTimeout(LATE_VALIDATION_MS);
      await expectEqual(() => state.textContent(), "Selecione");
      await expectEqual(() => form.getByRole("alert").count(), 0);
    },
  },
  {
    name: "opção desabilitada não é escolhida",
    width: 375,
    run: async ({ page, demo }) => {
      await findState(demo, "Com descrição e opção desabilitada")
        .getByRole("combobox")
        .click();
      const option = page.getByRole("option", { name: "Sergipe" });
      await expectEqual(() => option.getAttribute("aria-disabled"), "true");
    },
  },
];
