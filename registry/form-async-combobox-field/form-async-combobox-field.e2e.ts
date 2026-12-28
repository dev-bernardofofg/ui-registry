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
// A resposta da busca de uma letra demora 1,5 s na demo.
const LATE_RESPONSE_MS = 1700;
const DELAYED_SEARCH_MS = 350;

export const scenarios: IE2eScenario[] = [
  {
    name: "resposta atrasada não troca o resultado, e a busca velha é cancelada",
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      await form.getByRole("combobox", { name: "Cliente" }).click();
      const options = page.getByRole("option");
      await expectEqual(() => options.count(), 12);
      await page.keyboard.type("a");
      await page.waitForTimeout(DELAYED_SEARCH_MS);
      await page.keyboard.type("nd");
      const expected = [
        "Anderson Freitas",
        "André Vasconcelos",
        "Zélia Andrade",
      ];
      await expectEqual(() => options.allTextContents(), expected);
      await page.waitForTimeout(LATE_RESPONSE_MS);
      await expectEqual(() => options.allTextContents(), expected);
      await expectEqual(() => readOutput(demo, "Buscas canceladas"), ["a"]);
    },
  },
  {
    name: "Enter antes da resposta não escolhe um resultado da busca anterior",
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      const customer = form.getByRole("combobox", { name: "Cliente" });
      await customer.click();
      await expectEqual(() => page.getByRole("option").count(), 12);
      await page.keyboard.type("zelia");
      await page.keyboard.press("Enter");
      await expectEqual(
        () => page.getByRole("status").filter({ hasText: "Buscando" }).count(),
        1,
      );
      await expectEqual(
        () => page.getByRole("option").allTextContents(),
        ["Zélia Andrade"],
      );
      await page.keyboard.press("Enter");
      await expectEqual(() => customer.textContent(), "Zélia Andrade");
      await expectEqual(() => readOutput(demo), {
        customerId: "p-15",
        items: [{ sellerId: "" }],
      });
    },
  },
  {
    name: "o escolhido mantém o rótulo quando a próxima busca não o traz",
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      const customer = form.getByRole("combobox", { name: "Cliente" });
      await customer.click();
      await page.keyboard.type("zelia");
      await page.getByRole("option", { name: "Zélia Andrade" }).click();
      await customer.click();
      await expectEqual(() => page.getByRole("option").count(), 12);
      await page.keyboard.type("bianca");
      await expectEqual(() => page.getByRole("option").count(), 1);
      await page.keyboard.press("Escape");
      await expectEqual(() => customer.textContent(), "Zélia Andrade");
    },
  },
  {
    name: "em edição mostra o rótulo antes de buscar, e volta a ele",
    run: async ({ page, demo }) => {
      const state = findState(
        demo,
        "Em edição: o escolhido não está na primeira página",
      );
      const customer = state.getByRole("combobox");
      await expectEqual(() => customer.textContent(), "Zélia Andrade");
      await customer.click();
      await page.getByRole("option", { name: "Caio Menezes" }).click();
      await expectEqual(() => customer.textContent(), "Caio Menezes");
      await state.getByRole("button", { name: "Voltar ao salvo" }).click();
      await expectEqual(() => customer.textContent(), "Zélia Andrade");
    },
  },
  {
    name: "vazio e limpar a busca",
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      await form.getByRole("combobox", { name: "Cliente" }).click();
      await page.keyboard.type("xyz");
      await expectEqual(
        () =>
          page.getByRole("status").getByText("Nenhum resultado").isVisible(),
        true,
      );
      await page.getByPlaceholder("Buscar por nome").fill("");
      await expectEqual(() => page.getByRole("option").count(), 12);
    },
  },
  {
    name: "falha da API não aparece como vazio, e tentar de novo funciona pelo teclado",
    run: async ({ page, demo }) => {
      await findState(demo, "A primeira busca falha")
        .getByRole("combobox")
        .click();
      const retry = page.getByRole("button", { name: "Tentar de novo" });
      await expectEqual(() => retry.isVisible(), true);
      await expectEqual(
        () => page.getByRole("status").getByText("Nenhum resultado").count(),
        0,
      );
      await page.keyboard.press("Tab");
      await expectEqual(() => isFocused(retry), true);
      await page.keyboard.press("Enter");
      await expectEqual(() => page.getByRole("option").count(), 12);
      await expectEqual(() => isFocused(page.getByPlaceholder("Buscar")), true);
    },
  },
  {
    name: "em Dialog: rola com o mouse, clique escolhe, Esc fecha só a lista",
    run: async ({ page, demo }) => {
      await demo.getByRole("button", { name: "Abrir dialog" }).click();
      const dialog = page.getByRole("dialog", { name: "Repassar" });
      const trigger = dialog.getByRole("combobox");
      await trigger.click();
      await expectEqual(() => page.getByRole("option").count(), 12);
      const list = page.getByRole("listbox");
      await list.hover();
      await page.mouse.wheel(0, 400);
      await expectEqual(
        () => list.evaluate((element) => element.scrollTop > 0),
        true,
      );
      await page.getByRole("option", { name: "Heitor Campos" }).click();
      await expectEqual(() => trigger.textContent(), "Heitor Campos");
      await expectEqual(() => dialog.isVisible(), true);
      await trigger.press("Enter");
      await page.keyboard.type("iris");
      await expectEqual(() => page.getByRole("option").count(), 1);
      await page.keyboard.press("Enter");
      await expectEqual(() => trigger.textContent(), "Íris Cardoso");
      await trigger.press("Enter");
      await expectEqual(() => list.count(), 1);
      await page.keyboard.press("Escape");
      await expectEqual(() => list.count(), 0);
      await expectEqual(() => dialog.isVisible(), true);
    },
  },
  {
    name: "envio com erro foca o primeiro inválido, e reset limpa",
    width: 375,
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      const customer = form.getByRole("combobox", { name: "Cliente" });
      const seller = form.getByRole("combobox", { name: "Vendedor" });
      const submit = form.getByRole("button", { name: "Enviar" });
      await submit.click();
      await expectEqual(() => isFocused(customer), true);
      await customer.click();
      await page.getByRole("option", { name: "Alice Moura" }).click();
      await submit.click();
      await expectEqual(() => isFocused(seller), true);
      await expectEqual(
        () => form.getByRole("alert").allTextContents(),
        ["Escolha o vendedor"],
      );
      await form.getByRole("button", { name: "Limpar" }).click();
      await expectEqual(() => customer.textContent(), "Selecione o cliente");
      await expectEqual(() => form.getByRole("alert").count(), 0);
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
      await demo.getByRole("button", { name: "Abrir dialog" }).click();
      await page.getByRole("dialog").getByRole("combobox").click();
      await expectEqual(() => page.getByRole("option").count(), 12);
      await checkView({ page, demo });
    },
  },
  {
    name: "clicar fora só fecha a lista, sem acionar o que está embaixo",
    run: async ({ page, demo }) => {
      await page.setViewportSize({ width: 1280, height: 2000 });
      const outside = demo.getByRole("button", { name: "Abrir dialog" });
      const box = await outside.boundingBox();
      if (!box) throw new Error("O botão não está na tela.");
      const trigger = findState(demo, "Com erro").getByRole("combobox");
      await trigger.click();
      await expectEqual(() => page.getByRole("listbox").count(), 1);
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await expectEqual(() => page.getByRole("listbox").count(), 0);
      await expectEqual(() => page.getByRole("dialog").count(), 0);
      await expectEqual(() => isFocused(trigger), true);
    },
  },
  {
    name: "sem internet avisa, e a lista chega quando a conexão volta",
    run: async ({ page, demo }) => {
      await page.context().setOffline(true);
      await findState(demo, FORM_STATE)
        .getByRole("combobox", { name: "Cliente" })
        .click();
      const status = page.getByRole("status");
      await expectEqual(
        () => status.getByText("Não foi possível buscar.").count(),
        1,
      );
      await expectEqual(() => status.getByText("Buscando").count(), 0);
      await page.context().setOffline(false);
      await expectEqual(() => page.getByRole("option").count(), 12);
    },
  },
  {
    name: "o rótulo de selectedOption vence o que a lista já mostrou",
    run: async ({ page, demo }) => {
      const state = findState(demo, "O cadastro muda depois de carregado");
      const customer = state.getByRole("combobox");
      await customer.click();
      await expectEqual(() => page.getByRole("option").count(), 12);
      await page.keyboard.press("Escape");
      await state.getByRole("button", { name: "Renomear" }).click();
      await expectEqual(() => customer.textContent(), "Alice Moura Lima");
    },
  },
  {
    name: "a lista muda aberta, e Enter escolhe a primeira que ficou",
    run: async ({ page, demo }) => {
      const state = findState(demo, "O cadastro muda depois de carregado");
      const customer = state.getByRole("combobox");
      await customer.click();
      await expectEqual(() => page.getByRole("option").count(), 12);
      await page.keyboard.press("Escape");
      await customer.click();
      // A lista guardada aparece na hora, e a nova chega sem a opção em destaque.
      await expectEqual(() => page.getByRole("option").count(), 10);
      await page.keyboard.press("Enter");
      await expectEqual(() => customer.textContent(), "Anderson Freitas");
    },
  },
];
