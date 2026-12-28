import type { Locator, Page } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, isFocused, readOutput } from "../../scripts/e2e.util.ts";

const EVENTS = "O que aconteceu";
const findMenuButton = (demo: Locator, code: string) =>
  demo.getByRole("button", { name: `Ações de pedido ${code}` });
const findItem = (page: Page, name: string) =>
  page.getByRole("menuitem", { name });
const readMenuCount = (page: Page) => page.locator('[role="menu"]').count();

export const scenarios: IE2eScenario[] = [
  {
    name: "clicar no botão, no item e dentro do dialog não abre a linha",
    run: async ({ page, demo }) => {
      const button = findMenuButton(demo, "PED-1001");
      await button.click();
      await findItem(page, "Duplicar").click();
      await expectEqual(() => readOutput(demo, EVENTS), ["duplicar PED-1001"]);
      await expectEqual(() => readMenuCount(page), 0);
      await expectEqual(() => isFocused(button), true);

      await button.click();
      await findItem(page, "Editar").click();
      const dialog = page.getByRole("dialog");
      await dialog.getByLabel("Cliente").click();
      await dialog.getByRole("heading").click();
      await page.keyboard.press("Escape");
      await expectEqual(() => dialog.count(), 0);
      await expectEqual(() => readOutput(demo, EVENTS), ["duplicar PED-1001"]);

      await demo.getByText("PED-1002").click();
      await expectEqual(
        () => readOutput(demo, EVENTS),
        ["duplicar PED-1001", "abrir PED-1002"],
      );
    },
  },
  {
    name: "dialog aberto pelo menu devolve o foco ao botão da linha",
    run: async ({ page, demo }) => {
      const button = findMenuButton(demo, "PED-1003");
      await button.press("Enter");
      await expectEqual(() => isFocused(findItem(page, "Editar")), true);
      await page.keyboard.press("Enter");
      const field = page.getByRole("dialog").getByLabel("Cliente");
      await expectEqual(() => isFocused(field), true);
      await expectEqual(() => field.inputValue(), "Bruno Amostra");
      // O menu, ao sair, foca o botão dele: sem esperar, o teste passaria sem o item fazer nada.
      await expectEqual(() => readMenuCount(page), 0);
      await page.keyboard.press("Escape");
      await expectEqual(() => page.getByRole("dialog").count(), 0);
      await expectEqual(() => isFocused(button), true);
    },
  },
  {
    name: "ação que não vale some ou mostra o motivo, também pelo teclado",
    width: 375,
    run: async ({ page, demo }) => {
      const button = findMenuButton(demo, "PED-1004");
      await button.press("Enter");
      await expectEqual(() => isFocused(findItem(page, "Editar")), true);
      await expectEqual(() => findItem(page, "Duplicar").count(), 0);
      await page.keyboard.press("ArrowDown");
      const cancel = findItem(page, "Cancelar pedido");
      await expectEqual(() => isFocused(cancel), true);
      await expectEqual(
        () => cancel.textContent(),
        "Cancelar pedidoJá está cancelado",
      );
      await expectEqual(() => cancel.getAttribute("aria-disabled"), "true");
      await page.keyboard.press("Enter");
      await expectEqual(() => page.getByRole("alertdialog").count(), 0);
      await expectEqual(() => readMenuCount(page), 1);
    },
  },
  {
    name: "a mudança do registro chega ao menu da mesma linha",
    run: async ({ page, demo }) => {
      const button = findMenuButton(demo, "PED-1001");
      await button.press("Enter");
      await findItem(page, "Cancelar pedido").click();
      const dialog = page.getByRole("alertdialog");
      await dialog.getByRole("button", { name: "Cancelar pedido" }).click();
      await expectEqual(() => dialog.count(), 0);
      await expectEqual(() => isFocused(button), true);
      await button.press("Enter");
      await expectEqual(
        () => findItem(page, "Cancelar pedido").getAttribute("aria-disabled"),
        "true",
      );
      await expectEqual(() => findItem(page, "Duplicar").count(), 0);
      await expectEqual(() => readOutput(demo, EVENTS), []);
    },
  },
  {
    name: "clique duplo em um item roda a ação uma vez, e ela funciona de novo depois",
    run: async ({ page, demo }) => {
      const events = ["duplicar PED-1001"];
      for (let round = 0; round < 2; round += 1) {
        await findMenuButton(demo, "PED-1001").click();
        await findItem(page, "Duplicar").dblclick();
        await expectEqual(() => readMenuCount(page), 0);
        await expectEqual(() => readOutput(demo, EVENTS), events);
        events.push("duplicar PED-1001");
      }
    },
  },
];
