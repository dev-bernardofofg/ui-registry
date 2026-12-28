import type { Page } from "playwright-core";

import { checkBothWidths } from "../scripts/e2e-page.util.ts";
import { expectEqual, isFocused } from "../scripts/e2e.util.ts";
import type {
  FakeApiHandler,
  IRecipeModule,
  IRecipeScenario,
} from "../scripts/recipe.interface.ts";
import {
  countCalls,
  readAddress,
  serveApi,
} from "../scripts/recipe-api.util.ts";

const FAILED_REQUEST = /Failed to load resource/;
const PROFILE_PATH = "/settings/profile";
const COMPANY_PATH = "/settings/company";

async function openSettings(page: Page) {
  const state = {
    status: 200,
    writeDelayMs: 200,
    profile: { name: "Ana Exemplo", email: "ana@example.com" },
  };
  const handle: FakeApiHandler = ({ method, body }) => {
    if (method === "GET") return { body: state.profile };
    if (state.status === 422) {
      return {
        status: 422,
        body: { message: "Confira", errors: { email: ["E-mail já usado"] } },
      };
    }
    state.profile = Object(body);
    return { body, delayMs: state.writeDelayMs };
  };
  const calls = await serveApi(page, handle);
  await page.goto("/settings");
  await expectEqual(() => findName(page).inputValue(), "Ana Exemplo");
  return { state, calls };
}

const findName = (page: Page) => page.getByLabel("Nome");
const findTab = (page: Page, name: string) => page.getByRole("link", { name });
const findQuestion = (page: Page) =>
  page.getByRole("alertdialog", { name: "Sair sem salvar?" });
const click = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).click();

export const scenarios: IRecipeScenario[] = [
  {
    name: "abre na primeira aba, marca a atual, e recarregar mantém a aba",
    width: 375,
    run: async ({ page }) => {
      await openSettings(page);
      await expectEqual(async () => readAddress(page), PROFILE_PATH);
      await expectEqual(
        () => findTab(page, "Perfil").getAttribute("aria-current"),
        "page",
      );
      await checkBothWidths({ page, demo: page.locator("body") });
      await findTab(page, "Empresa").click();
      await page.getByText("Dados da empresa").waitFor();
      await page.reload();
      await page.getByText("Dados da empresa").waitFor();
      await expectEqual(
        () => findTab(page, "Empresa").getAttribute("aria-current"),
        "page",
      );
    },
  },
  {
    name: "trocar de aba com alteração pergunta uma vez, e ficar mantém o texto",
    run: async ({ page }) => {
      await openSettings(page);
      await findName(page).fill("Ana Nova");
      await findTab(page, "Empresa").click();
      await findQuestion(page).waitFor();
      await click(page, "Continuar editando");
      await expectEqual(() => findName(page).inputValue(), "Ana Nova");
      await expectEqual(async () => readAddress(page), PROFILE_PATH);
      await findTab(page, "Empresa").click();
      await click(page, "Sair sem salvar");
      await page.getByText("Dados da empresa").waitFor();
      await expectEqual(() => findQuestion(page).count(), 0);
      await expectEqual(async () => readAddress(page), COMPANY_PATH);
    },
  },
  {
    name: "depois de salvar não pergunta, e a aba volta com o valor salvo",
    run: async ({ page }) => {
      const { calls } = await openSettings(page);
      await findName(page).fill("  Ana Nova  ");
      await page.getByRole("button", { name: "Salvar" }).dblclick();
      await expectEqual(() => findName(page).inputValue(), "Ana Nova");
      await findTab(page, "Empresa").click();
      await page.getByText("Dados da empresa").waitFor();
      await expectEqual(() => findQuestion(page).count(), 0);
      await findTab(page, "Perfil").click();
      await expectEqual(() => findName(page).inputValue(), "Ana Nova");
      await expectEqual(async () => countCalls(calls, "PUT"), 1);
    },
  },
  {
    name: "o que se digita enquanto salva continua na tela, por salvar",
    run: async ({ page }) => {
      const { state } = await openSettings(page);
      state.writeDelayMs = 1200;
      await findName(page).fill("  Ana Nova  ");
      await click(page, "Salvar");
      const email = page.getByLabel("E-mail");
      await email.fill("nova@example.com");
      await expectEqual(() => findName(page).inputValue(), "Ana Nova");
      await expectEqual(() => email.inputValue(), "nova@example.com");
      await expectEqual(() => isFocused(email), true);
      await findTab(page, "Empresa").click();
      await findQuestion(page).waitFor();
      await click(page, "Continuar editando");
      await click(page, "Salvar");
      await expectEqual(async () => state.profile, {
        name: "Ana Nova",
        email: "nova@example.com",
      });
    },
  },
  {
    name: "erro de campo da API aparece no campo, sem toast",
    expectedErrors: FAILED_REQUEST,
    run: async ({ page }) => {
      const { state } = await openSettings(page);
      state.status = 422;
      await findName(page).fill("Ana Nova");
      await click(page, "Salvar");
      await expectEqual(
        () => page.getByRole("alert").allTextContents(),
        ["E-mail já usado"],
      );
      await expectEqual(() => isFocused(page.getByLabel("E-mail")), true);
      await expectEqual(() => page.locator("[data-sonner-toast]").count(), 0);
    },
  },
];

export const fixtures: IRecipeModule["fixtures"] = {
  vite: {
    "src/routes/settings.company.tsx": `import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/settings/company")({
  component: () => <p>Dados da empresa</p>,
});
`,
  },
};
