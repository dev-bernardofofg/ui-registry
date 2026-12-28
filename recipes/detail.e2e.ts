import type { Page } from "playwright-core";

import { checkBothWidths } from "../scripts/e2e-page.util.ts";
import { expectEqual } from "../scripts/e2e.util.ts";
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
const ME_DELAY_MS = 500;
const OFFLINE_TIMEOUT_MS = 8000;

async function openDetail(page: Page, { id = 1, role = "manager" } = {}) {
  const state = { hasClient: true, removeStatus: 204, detailStatus: 200 };
  const handle: FakeApiHandler = ({ method, path }) => {
    if (path === "/auth/me") return { body: { role }, delayMs: ME_DELAY_MS };
    if (method === "DELETE") {
      if (state.removeStatus === 204) state.hasClient = false;
      return { status: state.removeStatus };
    }
    if (state.detailStatus !== 200) return { status: state.detailStatus };
    if (path !== "/clients/1" || !state.hasClient) return { status: 404 };
    const body = { id: 1, name: "Ana Exemplo", email: null, status: "active" };
    return { body };
  };
  const calls = await serveApi(page, handle);
  await page.goto("/clients");
  await page.getByRole("link", { name: `Cliente ${id}` }).click();
  return { state, calls };
}

const findRemove = (page: Page) =>
  page.getByRole("button", { name: "Excluir", exact: true });
const findName = (page: Page) =>
  page.getByRole("heading", { name: "Ana Exemplo" });

export const scenarios: IRecipeScenario[] = [
  {
    name: "excluir leva à lista, e Voltar não abre o registro excluído",
    expectedErrors: FAILED_REQUEST,
    run: async ({ page }) => {
      const { calls } = await openDetail(page);
      await findRemove(page).click();
      await page
        .getByRole("alertdialog")
        .getByRole("button", { name: "Excluir" })
        .click();
      await page.getByRole("heading", { name: "Lista" }).waitFor();
      await expectEqual(() => page.getByRole("alertdialog").count(), 0);
      await expectEqual(async () => readAddress(page), "/clients");
      await expectEqual(
        async () => calls.filter(({ path }) => path === "/clients/1").length,
        2,
      );
      await expectEqual(async () => countCalls(calls, "DELETE"), 1);
      await page.goBack();
      await expectEqual(() => findName(page).count(), 0);
      await expectEqual(async () => readAddress(page), "/clients");
    },
  },
  {
    name: "404 diz que não existe, sem oferecer tentar de novo",
    width: 375,
    expectedErrors: FAILED_REQUEST,
    run: async ({ page }) => {
      await openDetail(page, { id: 9 });
      await page
        .getByRole("heading", { name: "Cliente não encontrado" })
        .waitFor();
      await expectEqual(
        () => page.getByRole("button", { name: "Tentar de novo" }).count(),
        0,
      );
    },
  },
  {
    name: "API fora do ar mostra o erro, e tentar de novo funciona",
    expectedErrors: FAILED_REQUEST,
    run: async ({ page }) => {
      const { state } = await openDetail(page);
      state.detailStatus = 503;
      await page.reload();
      const retry = page.getByRole("button", { name: "Tentar de novo" });
      await retry.waitFor({ timeout: OFFLINE_TIMEOUT_MS });
      state.detailStatus = 200;
      await retry.click();
      await findName(page).waitFor();
    },
  },
  {
    name: "sem permissão, o botão não aparece nem enquanto a sessão carrega",
    run: async ({ page }) => {
      const { calls } = await openDetail(page, { role: "viewer" });
      await findName(page).waitFor();
      await expectEqual(() => findRemove(page).count(), 0);
      await expectEqual(
        async () => calls.some(({ path }) => path === "/auth/me"),
        true,
      );
      await page.waitForTimeout(ME_DELAY_MS);
      await expectEqual(() => findRemove(page).count(), 0);
    },
  },
  {
    name: "falha ao excluir: um aviso só, com o dialog aberto, e vazio vira traço",
    width: 375,
    expectedErrors: FAILED_REQUEST,
    run: async ({ page }) => {
      const { state } = await openDetail(page);
      state.removeStatus = 503;
      await expectEqual(() => page.getByText("—").count(), 1);
      await findRemove(page).click();
      const dialog = page.getByRole("alertdialog");
      await dialog.getByRole("button", { name: "Excluir" }).click();
      await expectEqual(() => page.getByRole("alert").count(), 1);
      await expectEqual(() => page.locator("[data-sonner-toast]").count(), 0);
      await checkBothWidths({ page, demo: page.locator("body") });
    },
  },
];

export const fixtures: IRecipeModule["fixtures"] = {
  vite: {
    "src/routes/clients.tsx": `import { createFileRoute, Link } from "@tanstack/react-router";

const IDS = ["1", "9"];

export const Route = createFileRoute("/clients")({
  component: () => (
    <main>
      <h1>Lista</h1>
      {IDS.map((clientId) => (
        <Link key={clientId} to="/clients/$clientId" params={{ clientId }}>
          Cliente {clientId}
        </Link>
      ))}
    </main>
  ),
});
`,
  },
};
