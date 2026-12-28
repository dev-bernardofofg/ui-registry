import type { Page } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual } from "../../scripts/e2e.util.ts";

// O texto do aviso é do navegador. Aqui importa se ele apareceu.
async function reloadAndStay(page: Page) {
  const opened = page.waitForEvent("dialog");
  await page.evaluate(() => {
    setTimeout(() => window.location.reload());
  });
  const dialog = await opened;
  const type = dialog.type();
  await dialog.dismiss();
  return type;
}

async function reloadCountingDialogs(page: Page) {
  let dialogCount = 0;
  page.on("dialog", async (dialog) => {
    dialogCount += 1;
    await dialog.accept();
  });
  await page.reload();
  return dialogCount;
}

export const scenarios: IE2eScenario[] = [
  {
    name: "recarregar com alteração avisa, e ficar mantém o texto",
    run: async ({ page, demo }) => {
      const note = demo.getByLabel("Anotação");
      await note.fill("Ligar amanhã");
      await expectEqual(() => reloadAndStay(page), "beforeunload");
      await expectEqual(() => note.inputValue(), "Ligar amanhã");
    },
  },
  {
    name: "depois de guardar, ou com a alteração desfeita, recarrega sem avisar",
    run: async ({ page, demo }) => {
      const note = demo.getByLabel("Anotação");
      await note.fill("Ligar amanhã");
      await demo.getByRole("button", { name: "Guardar" }).click();
      await note.fill("Outro texto");
      await note.fill("Ligar amanhã");
      const dialogCount = await reloadCountingDialogs(page);
      await expectEqual(() => note.inputValue(), "");
      await expectEqual(() => Promise.resolve(dialogCount), 0);
    },
  },
];
