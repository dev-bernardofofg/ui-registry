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
    name: "remover etiqueta não abre a lista e leva o foco à vizinha",
    run: async ({ page, demo }) => {
      const state = findState(demo, "Preenchido");
      await expectEqual(() => demo.locator("button button").count(), 0);
      const remove = (label: string) =>
        state.getByRole("button", { name: `Remover ${label}` });
      await remove("Educação física").click();
      await expectEqual(
        () => state.getByRole("listitem").allTextContents(),
        ["Ciência de dados", "História"],
      );
      await expectEqual(() => page.getByRole("listbox").count(), 0);
      await expectEqual(() => isFocused(remove("História")), true);
      await page.keyboard.press("Enter");
      await expectEqual(() => isFocused(remove("Ciência de dados")), true);
      await page.keyboard.press("Enter");
      const trigger = state.getByRole("combobox");
      await expectEqual(() => isFocused(trigger), true);
      await expectEqual(() => trigger.textContent(), "Selecione");
      await expectEqual(() => page.getByRole("listbox").count(), 0);
    },
  },
  {
    name: "escolhe várias sem fechar, na ordem das opções, até o limite",
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      await form.getByRole("combobox", { name: "Assuntos" }).click();
      await page.keyboard.type("quimica");
      await expectEqual(
        () => page.getByRole("option").allTextContents(),
        ["Química"],
      );
      await page.keyboard.press("Enter");
      await page.getByPlaceholder("Buscar").fill("");
      await page.getByRole("option", { name: "Biologia" }).click();
      await page.getByRole("option", { name: "Música" }).click();
      await expectEqual(() => readOutput(demo), {
        topics: ["t-04", "t-13", "t-14"],
      });
      await expectEqual(
        () => page.getByText("Limite de 3 atingido").count(),
        1,
      );
      const history = page.getByRole("option", { name: "História" });
      await expectEqual(() => history.getAttribute("aria-disabled"), "true");
      await page.getByRole("option", { name: "Música" }).click();
      await expectEqual(() => history.getAttribute("aria-disabled"), "false");
      await page.keyboard.press("Escape");
      await expectEqual(
        () => form.getByRole("combobox").textContent(),
        "2 selecionados",
      );
    },
  },
  {
    name: "marcar e desmarcar não deixa o formulário alterado",
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      await form.getByRole("button", { name: "Carregar salvo" }).click();
      await form.getByRole("combobox").click();
      const economy = page.getByRole("option", { name: "Economia" });
      await economy.click();
      await expectEqual(() => readOutput(demo, "Alterado"), true);
      await economy.click();
      await expectEqual(() => readOutput(demo, "Alterado"), false);
    },
  },
  {
    name: "em Dialog: rola com o mouse, clique escolhe, Esc fecha só a lista",
    run: async ({ page, demo }) => {
      await demo.getByRole("button", { name: "Abrir dialog" }).click();
      const dialog = page.getByRole("dialog", { name: "Filtrar" });
      const trigger = dialog.getByRole("combobox");
      await trigger.click();
      const list = page.getByRole("listbox");
      await list.hover();
      await page.mouse.wheel(0, 400);
      await expectEqual(
        () => list.evaluate((element) => element.scrollTop > 0),
        true,
      );
      await page.getByRole("option", { name: "Química" }).click();
      await page.keyboard.press("Escape");
      await expectEqual(() => list.count(), 0);
      await expectEqual(() => dialog.isVisible(), true);
      await expectEqual(
        () => dialog.getByRole("listitem").allTextContents(),
        ["Química"],
      );
      await trigger.press("Enter");
      await page.keyboard.type("historia");
      await page.keyboard.press("Enter");
      await page.keyboard.press("Escape");
      await expectEqual(
        () => dialog.getByRole("listitem").allTextContents(),
        ["História", "Química"],
      );
      await dialog.getByRole("button", { name: "Remover História" }).click();
      await expectEqual(() => dialog.isVisible(), true);
      await expectEqual(() => trigger.textContent(), "1 selecionado");
    },
  },
  {
    name: "o escolhido mantém o rótulo quando a lista muda",
    run: async ({ page, demo }) => {
      const state = findState(
        demo,
        "A lista muda, e o escolhido mantém o rótulo",
      );
      await state.getByRole("button", { name: "Só ciências" }).click();
      await state.getByRole("combobox").click();
      await expectEqual(() => page.getByRole("option").count(), 3);
      await page.getByRole("option", { name: "Física" }).click();
      await page.keyboard.press("Escape");
      await expectEqual(
        () => state.getByRole("listitem").allTextContents(),
        ["Física", "Culinária"],
      );
    },
  },
  {
    name: "envio com erro leva o foco ao campo e anuncia a mensagem",
    width: 375,
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      const trigger = form.getByRole("combobox", { name: "Assuntos" });
      const submit = form.getByRole("button", { name: "Enviar" });
      await submit.click();
      await expectEqual(() => isFocused(trigger), true);
      await expectEqual(() => trigger.getAttribute("aria-invalid"), "true");
      await expectEqual(
        () => form.getByRole("alert").allTextContents(),
        ["Escolha ao menos um assunto"],
      );
      await page.keyboard.press("Enter");
      await page.getByRole("option", { name: "Filosofia" }).click();
      await page.keyboard.press("Escape");
      await submit.click();
      await expectEqual(() => readOutput(demo, "Enviado"), {
        topics: ["t-09"],
      });
    },
  },
  {
    name: "reset e setValue aparecem na tela",
    run: async ({ demo }) => {
      const form = findState(demo, FORM_STATE);
      await form.getByRole("button", { name: "Preencher" }).click();
      await expectEqual(
        () => form.getByRole("listitem").allTextContents(),
        ["Física"],
      );
      await form.getByRole("button", { name: "Limpar" }).click();
      await expectEqual(() => form.getByRole("listitem").count(), 0);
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
      await demo.getByRole("button", { name: "Abrir dialog" }).click();
      await page.getByRole("dialog").getByRole("combobox").click();
      await page.getByRole("option", { name: "Biologia" }).click();
      await page.getByRole("option", { name: "Ciência de dados" }).click();
      await page.getByRole("option", { name: "Educação física" }).click();
      await checkView({ page, demo });
    },
  },
  {
    name: "clicar fora só fecha a lista, sem acionar o que está embaixo",
    run: async ({ page, demo }) => {
      await page.setViewportSize({ width: 1280, height: 2000 });
      const outside = demo.getByRole("button", { name: "Só ciências" });
      const box = await outside.boundingBox();
      if (!box) throw new Error("O botão não está na tela.");
      const trigger = findState(demo, "Vazio").getByRole("combobox");
      await trigger.click();
      await expectEqual(() => page.getByRole("listbox").count(), 1);
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await expectEqual(() => page.getByRole("listbox").count(), 0);
      await expectEqual(() => outside.textContent(), "Só ciências");
      await expectEqual(() => isFocused(trigger), true);
    },
  },
  {
    name: "opção travada já escolhida não sai pela etiqueta",
    run: async ({ page, demo }) => {
      const state = findState(demo, "Com opção travada já escolhida");
      const remove = (label: string) =>
        state.getByRole("button", { name: `Remover ${label}` });
      await expectEqual(() => remove("Astronomia").isDisabled(), true);
      await remove("Biologia").click();
      await expectEqual(() => isFocused(remove("História")), true);
      await page.keyboard.press("Enter");
      // A vizinha que sobrou está travada e não recebe foco.
      await expectEqual(() => isFocused(state.getByRole("combobox")), true);
      await expectEqual(
        () => state.getByRole("listitem").allTextContents(),
        ["Astronomia"],
      );
    },
  },
  {
    name: "a lista muda aberta, e Enter escolhe a primeira que ficou",
    run: async ({ page, demo }) => {
      const state = findState(
        demo,
        "A lista muda, e o escolhido mantém o rótulo",
      );
      await state.getByRole("combobox").click();
      await expectEqual(() => page.getByRole("option").count(), 14);
      // Pelo DOM: com a lista aberta, o clique do mouse não chega no botão.
      await state
        .locator("button", { hasText: "Só ciências" })
        .dispatchEvent("click");
      await expectEqual(() => page.getByRole("option").count(), 3);
      await page.keyboard.press("Enter");
      await expectEqual(
        () => state.locator("li").allTextContents(),
        ["Biologia", "Culinária"],
      );
    },
  },
];
