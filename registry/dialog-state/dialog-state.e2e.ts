import type { Locator, Page } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import { expectEqual, isFocused, readOutput } from "../../scripts/e2e.util.ts";

// A animação dura 200 ms. Mais lenta, dá para olhar a saída sem corrida.
const slowDownExit = (page: Page) =>
  page.addStyleTag({
    content:
      '[data-slot^="dialog-"][data-state="closed"] { animation-duration: 1500ms !important; }',
  });

const readState = (dialog: Locator) => dialog.getAttribute("data-state");

export const scenarios: IE2eScenario[] = [
  {
    name: "o conteúdo não some nem troca durante a animação de saída",
    run: async ({ page, demo }) => {
      await slowDownExit(page);
      await demo.getByRole("button", { name: "Editar Ana Exemplo" }).click();
      const dialog = page.getByRole("dialog");
      const title = dialog.getByRole("heading");
      await expectEqual(() => title.textContent(), "Editar Ana Exemplo");
      await page.keyboard.press("Escape");
      await expectEqual(() => readState(dialog), "closed");
      await expectEqual(() => title.textContent(), "Editar Ana Exemplo");
      await expectEqual(
        () => dialog.getByLabel("Nome").inputValue(),
        "Ana Exemplo",
      );
      await expectEqual(() => dialog.count(), 0);
    },
  },
  {
    name: "abrir A, fechar e abrir B antes de a saída acabar mostra B",
    run: async ({ page, demo }) => {
      await slowDownExit(page);
      await demo.getByRole("button", { name: "Editar Ana Exemplo" }).click();
      const dialog = page.getByRole("dialog");
      await dialog.getByLabel("Nome").fill("Rascunho da Ana");
      await page.keyboard.press("Escape");
      await expectEqual(() => readState(dialog), "closed");
      // O fundo ainda cobre a página: o clique vai direto ao botão.
      await demo
        .locator('[aria-label="Editar Bruno Exemplo"]')
        .dispatchEvent("click");
      await expectEqual(() => readState(dialog), "open");
      await expectEqual(
        () => dialog.getByRole("heading").textContent(),
        "Editar Bruno Exemplo",
      );
      await expectEqual(
        () => dialog.getByLabel("Nome").inputValue(),
        "Bruno Exemplo",
      );
    },
  },
  {
    name: "criar depois de editar começa vazio, e salvar e criar outro também",
    run: async ({ page, demo }) => {
      const dialog = page.getByRole("dialog");
      await demo.getByRole("button", { name: "Editar Ana Exemplo" }).click();
      await dialog.getByRole("button", { name: "Salvar", exact: true }).click();
      await expectEqual(() => dialog.count(), 0);

      const create = demo.getByRole("button", { name: "Novo contato" });
      await create.click();
      const name = dialog.getByLabel("Nome");
      await expectEqual(() => name.inputValue(), "");
      await name.fill("Carla Exemplo");
      await dialog
        .getByRole("button", { name: "Salvar e criar outro" })
        .click();
      await expectEqual(() => name.inputValue(), "");
      await expectEqual(
        () => readOutput(demo),
        ["Ana Exemplo", "Carla Exemplo"],
      );
      await page.keyboard.press("Escape");
      await expectEqual(() => isFocused(create), true);
    },
  },
  {
    name: "o foco volta para o botão que abriu, inclusive pelo menu",
    width: 375,
    run: async ({ page, demo }) => {
      const dialog = page.getByRole("dialog");
      const edit = demo.getByRole("button", { name: "Editar Bruno Exemplo" });
      await edit.press("Enter");
      await dialog.waitFor();
      await checkView({ page, demo });
      await page.keyboard.press("Escape");
      await expectEqual(() => isFocused(edit), true);

      const menu = demo.getByRole("button", { name: "Ações de Bruno Exemplo" });
      await menu.press("Enter");
      const item = page.getByRole("menuitem", { name: "Editar pelo menu" });
      await expectEqual(() => isFocused(item), true);
      await checkView({ page, demo });
      await page.keyboard.press("Enter");
      await expectEqual(() => isFocused(dialog.getByLabel("Nome")), true);
      // O menu, ao sair, foca o botão dele: sem esperar, o teste passaria sem o item fazer nada.
      await expectEqual(() => page.locator('[role="menu"]').count(), 0);
      await page.keyboard.press("Escape");
      await expectEqual(() => dialog.count(), 0);
      await expectEqual(() => isFocused(menu), true);
    },
  },
];
