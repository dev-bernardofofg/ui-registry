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
    name: "o valor segue a ordem das opções, e não a dos cliques",
    run: async ({ demo }) => {
      const form = findState(demo, FORM_STATE);
      await form.getByRole("checkbox", { name: "Aplicativo" }).click();
      await form.getByRole("checkbox", { name: "E-mail" }).click();
      await expectEqual(() => readOutput(demo), {
        channels: ["email", "app"],
        note: "",
      });
    },
  },
  {
    name: "marcar e desmarcar não deixa o formulário alterado",
    run: async ({ demo }) => {
      const form = findState(demo, FORM_STATE);
      const text = form.getByRole("checkbox", { name: "Mensagem de texto" });
      const email = form.getByRole("checkbox", { name: "E-mail" });
      await text.click();
      await expectEqual(() => readOutput(demo, "Alterado"), true);
      await text.click();
      await expectEqual(() => readOutput(demo, "Alterado"), false);
      // Valor salvo em outra ordem, carregado depois da montagem.
      await form.getByRole("button", { name: "Carregar salvo" }).click();
      await expectEqual(() => email.isChecked(), true);
      await text.click();
      await expectEqual(() => readOutput(demo, "Alterado"), true);
      await text.click();
      await expectEqual(() => readOutput(demo, "Alterado"), false);
      await email.click();
      await email.click();
      await expectEqual(() => readOutput(demo, "Alterado"), false);
    },
  },
  {
    name: "envio com erro foca a primeira opção habilitada",
    width: 375,
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      const email = form.getByRole("checkbox", { name: "E-mail" });
      const submit = form.getByRole("button", { name: "Enviar" });
      await submit.click();
      await expectEqual(() => isFocused(email), true);
      await expectEqual(
        () => form.getByRole("alert").allTextContents(),
        ["Escolha ao menos um canal"],
      );
      await page.keyboard.press("Space");
      await expectEqual(() => form.getByRole("alert").count(), 0);
      await submit.click();
      await expectEqual(() => readOutput(demo, "Enviado"), {
        channels: ["email"],
        note: "",
      });
    },
  },
  {
    name: "grupo tem fieldset e legenda",
    run: async ({ demo }) => {
      await expectEqual(
        () =>
          findState(demo, FORM_STATE)
            .getByRole("group", { name: "Canais de contato" })
            .evaluate((element) => element.tagName),
        "FIELDSET",
      );
    },
  },
  {
    name: "reset e setValue aparecem na tela",
    run: async ({ demo }) => {
      const form = findState(demo, FORM_STATE);
      const app = form.getByRole("checkbox", { name: "Aplicativo" });
      await form.getByRole("button", { name: "Preencher" }).click();
      await expectEqual(() => app.isChecked(), true);
      await form.getByRole("button", { name: "Limpar" }).click();
      await expectEqual(() => app.isChecked(), false);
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
        1,
      );
      await checkView({ page, demo });
    },
  },
  {
    name: "limpar depois do erro e do envio não traz o erro de volta",
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      const discard = form.getByRole("button", { name: "Descartar" });
      await form.getByRole("button", { name: "Enviar" }).click();
      await expectEqual(() => form.getByRole("alert").count(), 1);
      await form.getByRole("checkbox", { name: "E-mail" }).click();
      await form.getByRole("button", { name: "Enviar" }).click();
      await expectEqual(
        () => form.locator('[data-demo-output="Enviado"]').count(),
        1,
      );
      await discard.click();
      await page.waitForTimeout(LATE_VALIDATION_MS);
      await expectEqual(() => form.getByRole("alert").count(), 0);
    },
  },
  {
    name: "valor fora das opções aparece marcado e dá para desmarcar",
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      const fax = form.getByRole("checkbox", { name: "fax" });
      await form.getByRole("button", { name: "Carregar antigo" }).click();
      await expectEqual(() => fax.isChecked(), true);
      await form.getByRole("button", { name: "Enviar" }).click();
      await expectEqual(
        () => form.getByRole("alert").allTextContents(),
        ["Canal que não existe mais"],
      );
      await fax.focus();
      await page.keyboard.press("Space");
      await expectEqual(() => fax.count(), 0);
      // A caixa sumiu: o foco não pode ir para o body.
      const email = form.getByRole("checkbox", { name: "E-mail" });
      await expectEqual(() => isFocused(email), true);
      await page.keyboard.press("Space");
      await form.getByRole("button", { name: "Enviar" }).click();
      await expectEqual(() => readOutput(demo, "Enviado"), {
        channels: ["email"],
        note: "",
      });
      // Valor inicial: desmarcado por engano, dá para marcar de novo.
      const saved = findState(
        demo,
        "Valor salvo que saiu das opções",
      ).getByRole("checkbox", { name: "fax" });
      await saved.click();
      await expectEqual(() => saved.isChecked(), false);
      await saved.click();
      await expectEqual(() => saved.isChecked(), true);
    },
  },
];
