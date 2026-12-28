import type { Locator, Page } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import {
  expectEqual,
  findState,
  isFocused,
  readOutput,
} from "../../scripts/e2e.util.ts";
import { THEME_SCRIPT } from "./theme-mode.constant.ts";

const isDark = (page: Page) =>
  page.evaluate(() => document.documentElement.classList.contains("dark"));

const activate = (demo: Locator) =>
  demo.getByRole("button", { name: "Ligar o tema nesta página" }).click();

async function chooseTheme(page: Page, demo: Locator, name: string) {
  await demo.getByRole("button", { name: "Tema", exact: true }).click();
  await page.getByRole("menuitemradio", { name }).click();
}

// Página mínima com o script no <head>. Anota a cor no começo do <body>, antes da primeira pintura.
async function openScriptPage(page: Page, storedTheme: string) {
  const address = new URL("/tema-de-teste.html", page.url()).href;
  await page.evaluate(
    (theme) => localStorage.setItem("theme", theme),
    storedTheme,
  );
  await page.route(address, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="pt-BR"><head><link rel="icon" href="data:,"><script>${THEME_SCRIPT}</script></head><body><script>document.body.dataset.first=document.documentElement.className</script></body></html>`,
    }),
  );
  await page.goto(address);
}

const readFirstClass = (page: Page) =>
  page.evaluate(() => document.body.dataset.first);

export const scenarios: IE2eScenario[] = [
  {
    name: "escuro vale na página e no aviso do sonner, com o sistema claro",
    run: async ({ page, demo }) => {
      await activate(demo);
      await expectEqual(() => isDark(page), false);
      await chooseTheme(page, demo, "Escuro");
      await expectEqual(() => isDark(page), true);
      await expectEqual(() => readOutput(demo), "dark");
      await demo.getByRole("button", { name: "Mostrar aviso" }).click();
      const toaster = page.locator("[data-sonner-toaster]");
      await expectEqual(
        () => toaster.getAttribute("data-sonner-theme"),
        "dark",
      );
      await demo.getByRole("button", { name: "Tema", exact: true }).click();
      const option = page.getByRole("menuitemradio", { name: "Escuro" });
      await expectEqual(() => option.getAttribute("aria-checked"), "true");
    },
  },
  {
    name: "sistema reage com a página aberta, e a escolha fixa, não",
    width: 375,
    run: async ({ page, demo }) => {
      await activate(demo);
      await demo.getByRole("button", { name: "Tema", exact: true }).click();
      await page.getByRole("menu").waitFor();
      await checkView({ page, demo });
      await page.getByRole("menuitemradio", { name: "Sistema" }).click();
      await page.emulateMedia({ colorScheme: "dark" });
      await expectEqual(() => isDark(page), true);
      await page.emulateMedia({ colorScheme: "light" });
      await expectEqual(() => isDark(page), false);
      await chooseTheme(page, demo, "Escuro");
      await page.emulateMedia({ colorScheme: "dark" });
      await page.emulateMedia({ colorScheme: "light" });
      await expectEqual(() => isDark(page), true);
    },
  },
  {
    name: "sem o script no head, o tema guardado vale quando o hook monta",
    run: async ({ page, demo }) => {
      await page.evaluate(() => localStorage.setItem("theme", "dark"));
      await expectEqual(() => isDark(page), false);
      await activate(demo);
      await expectEqual(() => readOutput(demo), "dark");
      await expectEqual(() => isDark(page), true);
    },
  },
  {
    name: "o script do head aplica o tema antes do body e segue o sistema",
    run: async ({ page }) => {
      await openScriptPage(page, "dark");
      await expectEqual(() => readFirstClass(page), "dark");
      await openScriptPage(page, "system");
      await expectEqual(() => readFirstClass(page), "");
      await page.emulateMedia({ colorScheme: "dark" });
      await expectEqual(() => isDark(page), true);
    },
  },
  {
    name: "outra aba muda o tema desta",
    run: async ({ page, demo }) => {
      await activate(demo);
      await expectEqual(() => readOutput(demo), "system");
      const otherTab = await page.context().newPage();
      await otherTab.goto(page.url());
      await otherTab.evaluate(() => localStorage.setItem("theme", "dark"));
      await expectEqual(() => readOutput(demo), "dark");
      await otherTab.close();
    },
  },
  {
    name: "com o estado de fora, só devolve a escolha",
    run: async ({ page, demo }) => {
      const state = findState(
        demo,
        "Só o botão, com o estado de fora (next-themes)",
      );
      await state
        .getByRole("button", { name: "Tema do exemplo" })
        .press("Enter");
      const light = page.getByRole("menuitemradio", { name: "Claro" });
      await light.press("ArrowDown");
      // O Radix move o foco em uma tarefa seguinte: o Enter na hora ainda cairia em "Claro".
      const dark = page.getByRole("menuitemradio", { name: "Escuro" });
      await expectEqual(() => isFocused(dark), true);
      await page.keyboard.press("Enter");
      await expectEqual(() => readOutput(state, "Recebido"), "dark");
      await expectEqual(() => isDark(page), false);
      await expectEqual(
        () => page.evaluate(() => localStorage.getItem("theme")),
        null,
      );
    },
  },
];
