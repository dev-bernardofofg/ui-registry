import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import { expectEqual, isFocused, readOutput } from "../../scripts/e2e.util.ts";

export const scenarios: IE2eScenario[] = [
  {
    name: "Esc e Cancelar resolvem com false, e confirmar, com true",
    run: async ({ page, demo }) => {
      const open = demo.getByRole("button", { name: "Simples" });
      const dialog = page.getByRole("alertdialog");
      await open.click();
      const cancel = dialog.getByRole("button", { name: "Cancelar" });
      await expectEqual(() => isFocused(cancel), true);
      await page.keyboard.press("Escape");
      await expectEqual(() => readOutput(demo), [false]);
      await expectEqual(() => isFocused(open), true);

      await open.click();
      await cancel.click();
      await expectEqual(() => readOutput(demo), [false, false]);
      await expectEqual(() => dialog.count(), 0);

      await open.click();
      await dialog.getByRole("button", { name: "Publicar" }).click();
      await expectEqual(() => readOutput(demo), [false, false, true]);
      await expectEqual(() => isFocused(open), true);
    },
  },
  {
    name: "com ação: ocupado, Esc e Cancelar não fecham, e ela roda uma vez",
    run: async ({ page, demo }) => {
      const open = demo.getByRole("button", { name: "Com ação" });
      await open.click();
      const dialog = page.getByRole("alertdialog");
      const submit = dialog.getByRole("button", { name: "Excluir" });
      await submit.dblclick();
      await expectEqual(() => submit.getAttribute("aria-disabled"), "true");
      await expectEqual(() => isFocused(submit), true);
      await page.keyboard.press("Escape");
      await dialog
        .getByRole("button", { name: "Cancelar" })
        .dispatchEvent("click");
      await expectEqual(() => dialog.getAttribute("data-state"), "open");
      await expectEqual(() => readOutput(demo), []);
      await expectEqual(() => readOutput(demo), [true]);
      await expectEqual(() => dialog.count(), 0);
      await expectEqual(() => readOutput(demo, "Vezes que a ação rodou"), 1);
      await expectEqual(() => isFocused(open), true);
    },
  },
  {
    name: "ação que falha mantém aberto, com mensagem, e tentar de novo funciona",
    width: 375,
    run: async ({ page, demo }) => {
      await demo
        .getByRole("button", { name: "Ação que falha uma vez" })
        .click();
      const dialog = page.getByRole("alertdialog");
      const submit = dialog.getByRole("button", { name: "Excluir" });
      await submit.click();
      await expectEqual(
        () => dialog.getByRole("alert").allTextContents(),
        ["Não foi possível concluir. Tente de novo."],
      );
      await expectEqual(() => isFocused(submit), true);
      await expectEqual(() => readOutput(demo), []);
      await checkView({ page, demo });
      await submit.click();
      await expectEqual(() => dialog.getByRole("alert").count(), 0);
      await expectEqual(() => readOutput(demo), [true]);
    },
  },
  {
    name: "fechar depois da falha resolve com false, e a mensagem não volta",
    run: async ({ page, demo }) => {
      const open = demo.getByRole("button", { name: "Ação que falha uma vez" });
      await open.click();
      const dialog = page.getByRole("alertdialog");
      await dialog.getByRole("button", { name: "Excluir" }).click();
      await dialog.getByRole("alert").waitFor();
      await page.keyboard.press("Escape");
      await expectEqual(() => readOutput(demo), [false]);
      await expectEqual(() => dialog.count(), 0);
      await open.click();
      await dialog.waitFor();
      await expectEqual(() => dialog.getByRole("alert").count(), 0);
    },
  },
  {
    name: "getErrorMessage que lança não prende o dialog",
    run: async ({ page, demo }) => {
      await demo.getByRole("button", { name: "Mensagem que falha" }).click();
      const dialog = page.getByRole("alertdialog");
      await dialog.getByRole("button", { name: "Excluir" }).click();
      await expectEqual(
        () => dialog.getByRole("alert").allTextContents(),
        ["Não foi possível concluir. Tente de novo."],
      );
      await page.keyboard.press("Escape");
      await expectEqual(() => readOutput(demo), [false]);
    },
  },
  {
    name: "duas confirmações seguidas, com o foco em Cancelar nas duas",
    run: async ({ page, demo }) => {
      const open = demo.getByRole("button", { name: "Duas seguidas" });
      await open.click();
      const dialog = page.getByRole("alertdialog");
      await dialog.getByRole("button", { name: "Excluir" }).click();
      await expectEqual(
        () => dialog.getByRole("heading").allTextContents(),
        ["Arquivar também as notas?"],
      );
      const cancel = dialog.getByRole("button", { name: "Cancelar" });
      await expectEqual(() => isFocused(cancel), true);
      await dialog.getByRole("button", { name: "Arquivar" }).click();
      await expectEqual(() => readOutput(demo), [true, true]);
      await expectEqual(() => isFocused(open), true);
    },
  },
  {
    name: "aberto por item de menu, o foco volta para o botão do menu",
    run: async ({ page, demo }) => {
      const menu = demo.getByRole("button", { name: "Ações do pedido" });
      await menu.press("Enter");
      const item = page.getByRole("menuitem", { name: "Excluir" });
      await expectEqual(() => isFocused(item), true);
      await page.keyboard.press("Enter");
      const cancel = page
        .getByRole("alertdialog")
        .getByRole("button", { name: "Cancelar" });
      await expectEqual(() => isFocused(cancel), true);
      // O menu, ao sair, foca o botão dele: sem esperar, o teste passaria sem o item fazer nada.
      await expectEqual(() => page.locator('[role="menu"]').count(), 0);
      await page.keyboard.press("Escape");
      await expectEqual(() => page.getByRole("alertdialog").count(), 0);
      await expectEqual(() => isFocused(menu), true);
      await expectEqual(() => readOutput(demo), [false]);
      // O menu e o dialog bloqueiam o clique no resto da página enquanto abertos.
      await demo.getByRole("button", { name: "Simples" }).click();
      await page.getByRole("alertdialog").waitFor();
    },
  },
  {
    name: "foco levado ao título fica nele, com a linha ainda na tela e depois que ela some",
    run: async ({ page, demo }) => {
      const row = demo.getByRole("button", { name: "Excluir a linha" });
      const title = demo.getByText("Pedidos da semana");
      await row.click();
      const dialog = page.getByRole("alertdialog");
      await dialog.getByRole("button", { name: "Excluir" }).click();
      await expectEqual(() => dialog.count(), 0);
      await expectEqual(() => row.count(), 1);
      await expectEqual(() => isFocused(title), true);
      await expectEqual(() => row.count(), 0);
      await expectEqual(() => isFocused(title), true);
    },
  },
];
