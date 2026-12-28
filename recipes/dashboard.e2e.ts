import type { Page } from "playwright-core";

import { checkBothWidths } from "../scripts/e2e-page.util.ts";
import { expectEqual } from "../scripts/e2e.util.ts";
import type {
  FakeApiHandler,
  IRecipeScenario,
} from "../scripts/recipe.interface.ts";
import { readAddress, serveApi } from "../scripts/recipe-api.util.ts";

const FAILED_REQUEST = /Failed to load resource/;
const OFFLINE_TIMEOUT_MS = 8000;
const JANUARY = "/dashboard?from=2026-01-01&to=2026-01-31";

async function openDashboard(page: Page, address: string) {
  const state = { salesStatus: 200 };
  const handle: FakeApiHandler = ({ path }) => {
    if (path === "/dashboard/cancellations") return { body: { count: 1234 } };
    if (state.salesStatus !== 200) return { status: state.salesStatus };
    return { body: { total: 1500.5, changePercent: null } };
  };
  const calls = await serveApi(page, handle);
  await page.goto(address);
  await page.getByText("1.234").waitFor();
  return { state, calls };
}

const findPeriod = (page: Page) =>
  page.getByRole("button", { name: "Período" });

export const scenarios: IRecipeScenario[] = [
  {
    name: "período da URL vai para a API, e recarregar o mantém",
    run: async ({ page }) => {
      const { calls } = await openDashboard(page, JANUARY);
      await page.reload();
      await page.getByText("1.234").waitFor();
      await expectEqual(async () => readAddress(page), JANUARY);
      await expectEqual(
        async () =>
          calls.every(({ search }) => search.get("to") === "2026-01-31"),
        true,
      );
    },
  },
  ...["?from=2026-01-01", "?from=2026-02-01&to=2026-01-01"].map(
    (search): IRecipeScenario => ({
      name: `período ruim em ${search} abre vazio, sem ir para a API`,
      run: async ({ page }) => {
        const { calls } = await openDashboard(page, `/dashboard${search}`);
        await expectEqual(
          async () => calls.map((call) => String(call.search)),
          ["", ""],
        );
        await findPeriod(page).waitFor();
      },
    }),
  ),
  {
    name: "Limpar tira o período da URL e da chamada",
    width: 375,
    run: async ({ page }) => {
      const { calls } = await openDashboard(page, JANUARY);
      await findPeriod(page).click();
      await page.getByRole("button", { name: "Limpar" }).click();
      await expectEqual(async () => readAddress(page), "/dashboard");
      await expectEqual(async () => {
        const last = calls[calls.length - 1];
        return last && String(last.search);
      }, "");
      await checkBothWidths({ page, demo: page.locator("body") });
    },
  },
  {
    name: "uma consulta fora do ar não derruba a outra nem vira zero",
    colorScheme: "dark",
    expectedErrors: FAILED_REQUEST,
    run: async ({ page }) => {
      const { state } = await openDashboard(page, JANUARY);
      await page.getByText("1.500,50").waitFor();
      state.salesStatus = 503;
      await page.reload();
      await page.getByText("1.234").waitFor();
      const failure = page.getByText(
        /não (?:foi possível|carregou|atualizou)/i,
      );
      await failure.first().waitFor({ timeout: OFFLINE_TIMEOUT_MS });
      await expectEqual(() => page.getByText("1.234").count(), 1);
      await expectEqual(() => page.getByText("R$ 0,00").count(), 0);
      await checkBothWidths({ page, demo: page.locator("body") });
    },
  },
];
