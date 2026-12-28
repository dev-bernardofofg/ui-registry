import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, findState, isFocused } from "../../scripts/e2e.util.ts";

// O erro volta depois do reset(), quando a validação termina.
const LATE_VALIDATION_MS = 200;

export const scenarios: IE2eScenario[] = [
  {
    name: "liga pelo rótulo e desliga pelo teclado",
    run: async ({ demo }) => {
      const active = demo.getByRole("switch", { name: "Cliente ativo" });
      await demo.getByText("Cliente ativo").click();
      await expectEqual(() => active.getAttribute("aria-checked"), "true");
      await active.press("Space");
      await expectEqual(() => active.getAttribute("aria-checked"), "false");
    },
  },
  {
    name: "envio com erro foca a chave, e limpar não traz o erro de volta",
    run: async ({ page, demo }) => {
      const form = findState(
        demo,
        "Interativo: envie desligado para ver o erro. Nada sai do navegador.",
      );
      const backup = form.getByRole("switch");
      const submit = form.getByRole("button", { name: "Enviar" });
      await submit.click();
      await expectEqual(() => form.getByRole("alert").count(), 1);
      await expectEqual(() => isFocused(backup), true);
      await backup.click();
      await submit.click();
      await expectEqual(
        () => form.locator('[data-demo-output="Enviado"]').count(),
        1,
      );
      await form.getByRole("button", { name: "Limpar" }).click();
      await page.waitForTimeout(LATE_VALIDATION_MS);
      await expectEqual(() => backup.getAttribute("aria-checked"), "false");
      await expectEqual(() => form.getByRole("alert").count(), 0);
    },
  },
  {
    name: "desabilitado não muda",
    run: async ({ demo }) => {
      const verified = demo.getByRole("switch", { name: "Conta verificada" });
      await verified.click({ force: true });
      await expectEqual(() => verified.getAttribute("aria-checked"), "true");
    },
  },
];
