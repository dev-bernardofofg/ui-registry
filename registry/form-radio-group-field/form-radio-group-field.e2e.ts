import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import {
  expectEqual,
  findState,
  isFocused,
  readOutput,
} from "../../scripts/e2e.util.ts";

const FORM_STATE =
  "Interativo: envie vazio para ver o erro. Nada sai do navegador.";

// O erro volta depois do reset(), quando a validação termina.
const LATE_VALIDATION_MS = 200;

export const scenarios: IE2eScenario[] = [
  {
    name: "envio com erro foca a primeira opção, na ordem da tela",
    width: 375,
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      const morning = form.getByRole("radio", { name: "Manhã" });
      const basic = form.getByRole("radio", { name: "Básico" });
      const submit = form.getByRole("button", { name: "Enviar" });
      await submit.click();
      await expectEqual(() => isFocused(morning), true);
      // Receber o foco não pode escolher a opção.
      await expectEqual(() => morning.isChecked(), false);
      await page.keyboard.press("Space");
      await expectEqual(() => morning.isChecked(), true);
      await submit.click();
      await expectEqual(() => isFocused(basic), true);
      await expectEqual(
        () =>
          form
            .getByRole("radiogroup", { name: "Plano" })
            .getAttribute("aria-invalid"),
        "true",
      );
      await expectEqual(
        () => form.getByRole("alert").allTextContents(),
        ["Escolha o plano"],
      );
    },
  },
  {
    name: "o cartão inteiro escolhe a opção, menos o desabilitado",
    run: async ({ demo }) => {
      const form = findState(demo, FORM_STATE);
      await form.getByText("Até dez pessoas e relatórios.").click();
      await expectEqual(() => readOutput(demo), {
        period: "",
        order: { plan: "team plan" },
        note: "",
      });
      const card = form.locator("label").filter({ hasText: "Básico" });
      await card.click({ position: { x: 4, y: 4 } });
      await expectEqual(
        () => form.getByRole("radio", { name: "Básico" }).isChecked(),
        true,
      );
      // force: o Playwright se recusa a clicar em cartão desabilitado, e a pessoa não.
      await form.getByText("Em breve.").click({ force: true });
      await expectEqual(() => readOutput(demo), {
        period: "",
        order: { plan: "basic plan" },
        note: "",
      });
    },
  },
  {
    name: "setas trocam a opção e pulam a desabilitada",
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      const team = form.getByRole("radio", { name: "Equipe" });
      await form.getByRole("radio", { name: "Básico" }).click();
      await page.keyboard.press("ArrowDown");
      await expectEqual(() => isFocused(team), true);
      await expectEqual(() => team.isChecked(), true);
      await page.keyboard.press("ArrowDown");
      await expectEqual(
        () => form.getByRole("radio", { name: "Básico" }).isChecked(),
        true,
      );
    },
  },
  {
    name: "grupo tem fieldset, legenda e descrição por opção",
    run: async ({ demo }) => {
      const form = findState(demo, FORM_STATE);
      await expectEqual(
        () => form.locator("fieldset > legend").allTextContents(),
        ["Turno", "Plano"],
      );
      // O valor "basic plan" tem espaço: em id, quebraria a ligação.
      const describedBy = await form
        .getByRole("radio", { name: "Básico", exact: true })
        .getAttribute("aria-describedby");
      await expectEqual(
        () => demo.locator(`[id="${describedBy}"]`).textContent(),
        "Para começar, com uma pessoa.",
      );
    },
  },
  {
    name: "reset e setValue aparecem na tela",
    run: async ({ demo }) => {
      const form = findState(demo, FORM_STATE);
      const team = form.getByRole("radio", { name: "Equipe" });
      await form.getByRole("button", { name: "Preencher" }).click();
      await expectEqual(() => team.isChecked(), true);
      await form.getByRole("button", { name: "Limpar" }).click();
      await expectEqual(
        () => form.locator('[data-state="checked"]').count(),
        0,
      );
      await expectEqual(() => readOutput(demo), {
        period: "",
        order: { plan: "" },
        note: "",
      });
    },
  },
  {
    name: "com tudo aberto em 375 px, sem rolagem lateral nem id repetido",
    width: 375,
    run: async ({ page, demo }) => {
      await findState(demo, FORM_STATE)
        .getByRole("button", { name: "Enviar" })
        .click();
      await expectEqual(
        () => findState(demo, FORM_STATE).getByRole("alert").count(),
        2,
      );
      await checkView({ page, demo });
    },
  },
  {
    name: "limpar depois do erro e do envio não traz o erro de volta",
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      const clear = form.getByRole("button", { name: "Limpar" });
      await form.getByRole("button", { name: "Enviar" }).click();
      await expectEqual(() => form.getByRole("alert").count(), 2);
      await form.getByRole("radio", { name: "Manhã" }).click();
      await form.getByRole("radio", { name: "Básico" }).click();
      await form.getByRole("button", { name: "Enviar" }).click();
      await expectEqual(
        () => form.locator('[data-demo-output="Enviado"]').count(),
        1,
      );
      await clear.click();
      await page.waitForTimeout(LATE_VALIDATION_MS);
      await expectEqual(() => form.getByRole("alert").count(), 0);
    },
  },
  {
    name: "valor antigo fora das opções não passa no envio",
    run: async ({ demo }) => {
      const form = findState(demo, FORM_STATE);
      await form.getByRole("radio", { name: "Manhã" }).click();
      await form.getByRole("button", { name: "Carregar antigo" }).click();
      await form.getByRole("button", { name: "Enviar" }).click();
      await expectEqual(
        () => form.getByRole("alert").allTextContents(),
        ["Escolha o plano"],
      );
      await expectEqual(
        () => isFocused(form.getByRole("radio", { name: "Básico" })),
        true,
      );
    },
  },
];
