import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import { expectEqual, isFocused, readOutput } from "../../scripts/e2e.util.ts";

// O erro volta depois do reset(), quando a validação termina.
const LATE_VALIDATION_MS = 200;

export const scenarios: IE2eScenario[] = [
  {
    name: "aceite desmarcado barra o envio, foca a caixa e anuncia o erro",
    width: 375,
    run: async ({ demo }) => {
      const terms = demo.getByRole("checkbox", { name: "termos de uso" });
      const submit = demo.getByRole("button", { name: "Enviar" });
      await submit.click();
      await expectEqual(() => isFocused(terms), true);
      await expectEqual(() => terms.getAttribute("aria-invalid"), "true");
      const describedBy = await terms.getAttribute("aria-describedby");
      await expectEqual(
        () => demo.locator(`[id="${describedBy}"]`).textContent(),
        "Aceite os termos para continuar",
      );
      await expectEqual(
        () => demo.locator('[data-demo-output="Enviado"]').count(),
        0,
      );
      await terms.press("Space");
      await expectEqual(() => terms.getAttribute("aria-invalid"), "false");
      await submit.click();
      await expectEqual(() => readOutput(demo, "Enviado"), {
        terms: true,
        contact: { news: false },
        note: "",
      });
    },
  },
  {
    name: "link do rótulo não marca a caixa, e o texto marca",
    run: async ({ page, demo }) => {
      const terms = demo.getByRole("checkbox", { name: "termos de uso" });
      await demo.getByRole("link", { name: "termos de uso" }).click();
      await expectEqual(async () => new URL(page.url()).hash, "#termos");
      await expectEqual(() => terms.isChecked(), false);
      await demo
        .getByText("Li e aceito os")
        .click({ position: { x: 5, y: 5 } });
      await expectEqual(() => terms.isChecked(), true);
    },
  },
  {
    name: "o rótulo com link quebra como texto, e não em colunas",
    width: 375,
    run: async ({ demo }) => {
      const link = demo.getByRole("link", { name: "termos de uso" });
      await expectEqual(
        () =>
          link.evaluate(
            (element) =>
              getComputedStyle(element.parentElement || element).display,
          ),
        "block",
      );
    },
  },
  {
    name: "reset e setValue aparecem na tela",
    run: async ({ demo }) => {
      const terms = demo.getByRole("checkbox", { name: "termos de uso" });
      await demo.getByRole("button", { name: "Preencher" }).click();
      await expectEqual(() => terms.isChecked(), true);
      await demo.getByRole("button", { name: "Limpar" }).click();
      await expectEqual(() => terms.isChecked(), false);
      await expectEqual(() => readOutput(demo), {
        terms: false,
        contact: { news: false },
        note: "",
      });
    },
  },
  {
    name: "com tudo aberto em 375 px, sem rolagem lateral nem id repetido",
    width: 375,
    run: async ({ page, demo }) => {
      await demo.getByRole("button", { name: "Enviar" }).click();
      await expectEqual(() => demo.getByRole("alert").count(), 2);
      await checkView({ page, demo });
    },
  },
  {
    name: "limpar depois do erro e do envio não traz o erro de volta",
    run: async ({ page, demo }) => {
      const terms = demo.getByRole("checkbox", { name: "termos de uso" });
      const submit = demo.getByRole("button", { name: "Enviar" });
      const clear = demo.getByRole("button", { name: "Limpar" });
      // A outra é a do estado "Com erro".
      const alerts = demo.getByRole("alert");
      await submit.click();
      await expectEqual(() => alerts.count(), 2);
      await terms.click();
      await submit.click();
      await expectEqual(
        () => demo.locator('[data-demo-output="Enviado"]').count(),
        1,
      );
      await clear.click();
      await page.waitForTimeout(LATE_VALIDATION_MS);
      await expectEqual(() => terms.isChecked(), false);
      await expectEqual(() => alerts.count(), 1);
    },
  },
];
