import type { Locator } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import { expectEqual, isFocused, readOutput } from "../../scripts/e2e.util.ts";

const PORTRAIT = { width: 375, height: 800 };
const LANDSCAPE = { width: 800, height: 375 };
const SHORT_SCREEN = { width: 375, height: 500 };

const readBox = (dialog: Locator) =>
  dialog.evaluate((element) => {
    const { left, right, bottom, top } = element.getBoundingClientRect();
    return {
      isAtBottom: Math.round(bottom) === window.innerHeight,
      isFullWidth: Math.round(right - left) === window.innerWidth,
      isInside: top >= 0 && bottom <= window.innerHeight + 1,
    };
  });

export const scenarios: IE2eScenario[] = [
  {
    name: "girar a tela não apaga o que foi digitado nem tira o foco",
    width: 375,
    run: async ({ page, demo }) => {
      await page.setViewportSize(PORTRAIT);
      await demo.getByRole("button", { name: "Novo endereço" }).click();
      const dialog = page.getByRole("dialog");
      const name = dialog.getByLabel("Apelido");
      await name.fill("Casa da praia");
      const sheet = { isAtBottom: true, isFullWidth: true, isInside: true };
      await expectEqual(() => readBox(dialog), sheet);
      await checkView({ page, demo });

      await page.setViewportSize(LANDSCAPE);
      const centered = {
        isAtBottom: false,
        isFullWidth: false,
        isInside: true,
      };
      await expectEqual(() => readBox(dialog), centered);
      await expectEqual(() => name.inputValue(), "Casa da praia");
      await expectEqual(() => isFocused(name), true);

      await page.setViewportSize(PORTRAIT);
      await expectEqual(() => name.inputValue(), "Casa da praia");
      await name.press("Enter");
      await expectEqual(() => readOutput(demo, "Enviado"), "Casa da praia");
      await expectEqual(() => dialog.count(), 0);
    },
  },
  {
    name: "conteúdo longo rola por dentro, e o título e o fechar ficam",
    width: 375,
    run: async ({ page, demo }) => {
      await page.setViewportSize(SHORT_SCREEN);
      await demo.getByRole("button", { name: "Ver termos" }).click();
      const dialog = page.getByRole("dialog");
      await expectEqual(async () => (await readBox(dialog)).isInside, true);
      const close = dialog.getByRole("button", { name: "Entendi" });
      await close.scrollIntoViewIfNeeded();
      const title = dialog.getByRole("heading", { name: "Termos de exemplo" });
      await expectEqual(
        () => title.evaluate((node) => node.getBoundingClientRect().top >= 0),
        true,
      );
      await checkView({ page, demo });
      await dialog.getByRole("button", { name: "Fechar" }).click();
      await expectEqual(() => dialog.count(), 0);
    },
  },
];
