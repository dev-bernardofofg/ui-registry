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

export const scenarios: IE2eScenario[] = [
  {
    name: "mostrar a senha não envia o formulário nem apaga o texto",
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      const current = form.getByLabel("Senha atual", { exact: true });
      await current.pressSequentially("abc 123");
      await expectEqual(() => current.getAttribute("type"), "password");
      const show = form.getByRole("button", { name: "Mostrar senha" }).first();
      await show.click();
      await expectEqual(() => current.getAttribute("type"), "text");
      await expectEqual(() => current.inputValue(), "abc 123");
      const hide = form.getByRole("button", { name: "Ocultar senha" });
      await expectEqual(() => isFocused(hide), true);
      await page.keyboard.press("Enter");
      await expectEqual(() => current.getAttribute("type"), "password");
      await expectEqual(() => readOutput(demo, "Envios"), 0);
      await expectEqual(() => form.getByRole("alert").count(), 0);
    },
  },
  {
    name: "as regras acompanham a digitação",
    run: async ({ demo }) => {
      const form = findState(demo, FORM_STATE);
      const next = form.getByLabel("Senha nova", { exact: true });
      const readRules = () => form.getByRole("listitem").allTextContents();
      await expectEqual(readRules, [
        "Ao menos 8 caracteres: pendente",
        "Uma letra maiúscula: pendente",
        "Um número: pendente",
      ]);
      await next.pressSequentially("Abc4");
      await expectEqual(readRules, [
        "Ao menos 8 caracteres: pendente",
        "Uma letra maiúscula: atendida",
        "Um número: atendida",
      ]);
      await next.press("Backspace");
      await expectEqual(readRules, [
        "Ao menos 8 caracteres: pendente",
        "Uma letra maiúscula: atendida",
        "Um número: pendente",
      ]);
    },
  },
  {
    name: "envio com erro foca o primeiro inválido, e depois o segundo",
    width: 375,
    run: async ({ demo }) => {
      const form = findState(demo, FORM_STATE);
      const current = form.getByLabel("Senha atual", { exact: true });
      const next = form.getByLabel("Senha nova", { exact: true });
      const submit = form.getByRole("button", { name: "Enviar" });
      await submit.click();
      await expectEqual(() => isFocused(current), true);
      await current.fill("antiga");
      await submit.click();
      await expectEqual(() => isFocused(next), true);
      await expectEqual(() => next.getAttribute("aria-invalid"), "true");
      await next.fill("Exemplo123");
      await next.press("Enter");
      await expectEqual(() => readOutput(demo, "Envios"), 1);
    },
  },
  {
    name: "reset e setValue aparecem na tela",
    run: async ({ demo }) => {
      const form = findState(demo, FORM_STATE);
      const next = form.getByLabel("Senha nova", { exact: true });
      await form.getByRole("button", { name: "Preencher" }).click();
      await expectEqual(() => next.inputValue(), "Exemplo123");
      await expectEqual(
        async () =>
          (await form.getByRole("listitem").allTextContents()).filter((text) =>
            text.endsWith("atendida"),
          ).length,
        3,
      );
      await form.getByRole("button", { name: "Limpar" }).click();
      await expectEqual(() => next.inputValue(), "");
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
];
