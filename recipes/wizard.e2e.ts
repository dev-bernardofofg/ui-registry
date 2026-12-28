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
const NEW_PATH = "/events/new";

async function openWizard(page: Page) {
  const state = { status: 201 };
  const handle: FakeApiHandler = () => {
    if (state.status === 201) return { status: 201, body: {}, delayMs: 200 };
    return {
      status: 422,
      body: { message: "Confira", errors: { name: ["Nome já usado"] } },
    };
  };
  const calls = await serveApi(page, handle);
  await page.goto("/");
  await page.getByRole("link", { name: "Novo evento" }).click();
  await page.getByLabel("Nome").fill("Feira de livros");
  await page.getByLabel("Quantas pessoas falam").fill("3");
  return { state, calls };
}

const click = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).click();
const findQuestion = (page: Page) =>
  page.getByRole("alertdialog", { name: "Sair sem salvar?" });

async function goToPlace(page: Page, seats: string) {
  await click(page, "Continuar");
  await page.getByLabel("Lugares").fill(seats);
}

export const scenarios: IRecipeScenario[] = [
  {
    name: "sair pergunta uma vez em qualquer etapa, e continuar mantém o texto",
    run: async ({ page }) => {
      await openWizard(page);
      await page.goBack();
      await click(page, "Continuar editando");
      await expectEqual(async () => readAddress(page), NEW_PATH);
      await goToPlace(page, "10");
      await page.goBack();
      await findQuestion(page).waitFor();
      await click(page, "Continuar editando");
      await expectEqual(() => page.getByLabel("Lugares").inputValue(), "10");
      await click(page, "Voltar");
      await expectEqual(
        () => page.getByLabel("Nome").inputValue(),
        "Feira de livros",
      );
      await page.goBack();
      await click(page, "Sair sem salvar");
      await page.getByRole("heading", { name: "Início" }).waitFor();
      await expectEqual(() => findQuestion(page).count(), 0);
    },
  },
  {
    name: "regra entre etapas não prende na primeira e acusa na segunda",
    width: 375,
    run: async ({ page }) => {
      await openWizard(page);
      await goToPlace(page, "2");
      await click(page, "Criar evento");
      await expectEqual(
        () => page.getByRole("alert").allTextContents(),
        ["Há mais gente falando do que lugares"],
      );
      await expectEqual(() => isFocused(page.getByLabel("Lugares")), true);
      await checkBothWidths({ page, demo: page.locator("body") });
    },
  },
  {
    name: "clique duplo em Criar faz uma chamada, e sair depois não pergunta",
    run: async ({ page }) => {
      const { calls } = await openWizard(page);
      await goToPlace(page, "10");
      await page.getByRole("button", { name: "Criar evento" }).dblclick();
      await page.getByRole("heading", { name: "Início" }).waitFor();
      await expectEqual(() => findQuestion(page).count(), 0);
      await expectEqual(async () => countCalls(calls, "POST"), 1);
      await expectEqual(async () => calls[0]?.body, {
        name: "Feira de livros",
        speakers: 3,
        seats: 10,
      });
    },
  },
  {
    name: "erro de campo da API volta para a etapa dele, sem toast",
    expectedErrors: FAILED_REQUEST,
    run: async ({ page }) => {
      const { state } = await openWizard(page);
      state.status = 422;
      await goToPlace(page, "10");
      await click(page, "Criar evento");
      await expectEqual(
        () => page.getByRole("alert").allTextContents(),
        ["Nome já usado"],
      );
      await expectEqual(() => isFocused(page.getByLabel("Nome")), true);
      await expectEqual(() => page.locator("[data-sonner-toast]").count(), 0);
    },
  },
];

export const fixtures: IRecipeModule["fixtures"] = {
  vite: {
    "src/routes/index.tsx": `import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: () => (
    <main>
      <h1>Início</h1>
      <Link to="/events/new">Novo evento</Link>
    </main>
  ),
});
`,
  },
};
