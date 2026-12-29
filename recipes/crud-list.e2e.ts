import type { Locator, Page } from "playwright-core";

import { LOCAL_HOST } from "../scripts/e2e.constant.ts";
import { checkBothWidths } from "../scripts/e2e-page.util.ts";
import { expectEqual, isFocused } from "../scripts/e2e.util.ts";
import type {
  FakeApiHandler,
  IRecipeModule,
  IFakeClient,
  IRecipeScenario,
} from "../scripts/recipe.interface.ts";
import {
  countCalls,
  readAddress,
  serveApi,
} from "../scripts/recipe-api.util.ts";

const TOTAL = 21;
const LIST_DELAY_MS = 1200;
const DETAIL_DELAY_MS = 1500;
const READ_DELAYS_MS = [300, 800];
const REACTION_MS = 100;
const TYPING_DELAY_MS = 60;
// Mais que a busca do registro e a animação do dialog.
const SETTLE_MS = 1500;
const OFFLINE_TIMEOUT_MS = 8000;
const FAILED_REQUEST = /Failed to load resource/;

function createClientsApi() {
  const state = {
    rows: Array.from({ length: TOTAL }, (_, index): IFakeClient => ({
      id: index + 1,
      name: `Cliente ${String(index + 1).padStart(2, "0")}`,
      email: `cliente${index + 1}@example.com`,
      status: index % 2 === 0 ? "active" : "blocked",
    })),
    listDelayMs: 0,
    detailDelayMs: 0,
    writeDelayMs: 0,
    listStatus: 200,
    detailStatus: 200,
    writeStatus: 200,
    // API que responde 404 à página além da última.
    isMissingPage404: false,
  };

  const readList = (search: URLSearchParams) => {
    if (state.listStatus !== 200) return { status: state.listStatus };
    const page = Number(search.get("page"));
    const pageSize = Number(search.get("pageSize"));
    const found = state.rows.filter(
      ({ name, status }) =>
        name.toLowerCase().includes((search.get("q") || "").toLowerCase()) &&
        (!search.get("status") || status === search.get("status")),
    );
    if (search.get("sortBy") === "name" && search.get("isDesc") === "true") {
      found.reverse();
    }
    const items = found.slice((page - 1) * pageSize, page * pageSize);
    if (state.isMissingPage404 && items.length === 0) return { status: 404 };
    return {
      body: { items, total: found.length },
      delayMs: state.listDelayMs,
    };
  };

  const readDetail = (id: number) => {
    const delayMs = state.detailDelayMs;
    if (state.detailStatus !== 200) {
      return { status: state.detailStatus, delayMs };
    }
    const row = state.rows.find((entry) => entry.id === id);
    if (!row) return { status: 404, body: { message: "Not Found" }, delayMs };
    return { body: { ...row }, delayMs };
  };

  const handle: FakeApiHandler = ({ method, path, search, body }) => {
    // Com a receita de login no mesmo projeto, a guarda pergunta quem entrou.
    if (path === "/auth/me") return { body: { name: "Ana Exemplo" } };
    if (method === "GET" && path !== "/clients") {
      return readDetail(Number(path.split("/")[2]));
    }
    if (method === "GET") return readList(search);
    const delayMs = state.writeDelayMs;
    if (state.writeStatus === 422) {
      return {
        status: 422,
        body: { message: "Confira", errors: { email: ["E-mail já usado"] } },
      };
    }
    if (state.writeStatus !== 200) return { status: state.writeStatus };
    const id = Number(path.split("/")[2]);
    const values = Object(body);
    if (method === "POST") {
      const row = { ...values, id: state.rows.length + 1 };
      state.rows.push(row);
      return { status: 201, body: row, delayMs };
    }
    const row = state.rows.find((entry) => entry.id === id);
    if (!row) return { status: 404, body: { message: "Not Found" } };
    if (method === "DELETE") {
      state.rows = state.rows.filter((entry) => entry !== row);
      return { status: 204, delayMs };
    }
    Object.assign(row, values);
    return { body: { ...row }, delayMs };
  };
  return { state, handle };
}

async function openList(page: Page, address = "/clients") {
  const { state, handle } = createClientsApi();
  const calls = await serveApi(page, handle);
  await page
    .context()
    .addCookies([
      { name: "session", value: "1", domain: LOCAL_HOST, path: "/" },
    ]);
  await page.goto(address);
  await page.getByRole("cell").first().waitFor();
  return { state, calls };
}

const readStatus = (page: Page) =>
  page.getByRole("navigation").getByRole("status").textContent();
const readPageText = (page: Page) =>
  page
    .getByRole("navigation")
    .getByText(/^Página \d+ de \d+$/)
    .textContent();
const click = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).click();
const findTitle = (page: Page) =>
  page.getByRole("heading", { name: "Clientes", exact: true });
const findSearch = (page: Page) =>
  page.getByRole("searchbox", { name: "Buscar cliente" });
const countToasts = (page: Page) => page.locator("[data-sonner-toast]").count();
const findRow = (page: Page, name: string) =>
  page.getByRole("row").filter({ hasText: name });

// No TanStack Router, a rota da listagem é da receita, e o link entra por fora do React.
const addReportLink = (page: Page) =>
  page.evaluate(() => {
    const router = Reflect.get(window, "__TSR_ROUTER__");
    if (!router) return;
    const link = document.createElement("a");
    link.href = "/report";
    link.textContent = "Relatório";
    link.addEventListener("click", (event) => {
      event.preventDefault();
      router.navigate({ to: "/report" });
    });
    document.body.prepend(link);
  });

const findLoading = (page: Page) =>
  page.getByRole("dialog").getByText("Carregando...");

// Como a pessoa clica: no lugar da tela, sem esperar o que está por cima sair. Com o dialog aberto, o
// getByRole não acha o que está atrás dele: o lugar é lido antes.
async function findPlace(page: Page, target: Locator) {
  const box = await target.boundingBox();
  if (!box) throw new Error("O alvo do clique não está na tela.");
  return () => page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

const addHeaderField = (page: Page) =>
  page.evaluate(() => {
    const input = document.createElement("input");
    input.setAttribute("aria-label", "Buscar no sistema");
    document.body.prepend(input);
  });

async function openAction(page: Page, client: string, action: string) {
  await page
    .getByRole("button", { name: `Ações de cliente ${client}` })
    .click();
  await page.getByRole("menuitem", { name: action }).click();
}

export const scenarios: IRecipeScenario[] = [
  {
    name: "recarregar mantém busca, filtro, ordem e página",
    run: async ({ page }) => {
      const { calls } = await openList(page);
      await expectEqual(
        () => findRow(page, "Cliente 02").getByText("Bloqueado").count(),
        1,
      );
      await findSearch(page).fill("cliente");
      await expectEqual(async () => readAddress(page), "/clients?q=cliente");
      await page.getByRole("combobox", { name: "Situação" }).click();
      await page.getByRole("option", { name: "Ativo" }).click();
      await page.getByRole("button", { name: "Nome" }).click();
      await page.getByRole("button", { name: "Nome" }).click();
      await click(page, "Próxima página");
      await findRow(page, "Cliente 01").waitFor();
      const address = readAddress(page);
      await page.reload();
      await findRow(page, "Cliente 01").waitFor();
      await expectEqual(async () => readAddress(page), address);
      await expectEqual(() => findSearch(page).inputValue(), "cliente");
      await expectEqual(() => readPageText(page), "Página 2 de 2");
      const last = calls[calls.length - 1];
      await expectEqual(async () => last && Object.fromEntries(last.search), {
        q: "cliente",
        status: "active",
        page: "2",
        pageSize: "10",
        sortBy: "name",
        isDesc: "true",
      });
    },
  },
  {
    name: "da página 2, Voltar vai à 1, e busca e filtro não criam registro",
    run: async ({ page }) => {
      await openList(page);
      const initial = await page.evaluate(() => window.history.length);
      await findSearch(page).fill("cliente");
      await expectEqual(async () => readAddress(page), "/clients?q=cliente");
      await click(page, "Próxima página");
      await expectEqual(() => readPageText(page), "Página 2 de 3");
      await expectEqual(
        () => page.evaluate(() => window.history.length),
        initial + 1,
      );
      await page.goBack();
      await expectEqual(() => readPageText(page), "Página 1 de 3");
      await expectEqual(async () => readAddress(page), "/clients?q=cliente");
    },
  },
  {
    name: "buscar na página 3 volta à página 1",
    run: async ({ page }) => {
      await openList(page, "/clients?page=3");
      await expectEqual(() => readPageText(page), "Página 3 de 3");
      await findSearch(page).fill("cliente 0");
      await expectEqual(() => readPageText(page), "Página 1 de 1");
      await expectEqual(
        async () => new URL(page.url()).searchParams.get("page"),
        null,
      );
    },
  },
  {
    name: "excluir o último da última página mostra a anterior, com o foco no título",
    run: async ({ page }) => {
      await openList(page, "/clients?page=3");
      await openAction(page, "Cliente 21", "Excluir");
      await click(page, "Excluir");
      await expectEqual(() => page.getByRole("alertdialog").count(), 0);
      await findRow(page, "Cliente 20").waitFor();
      await expectEqual(() => readPageText(page), "Página 2 de 2");
      await expectEqual(() => isFocused(findTitle(page)), true);
      await expectEqual(() => countToasts(page), 1);
    },
  },
  {
    name: "o mesmo com API que responde 404 à página que sumiu",
    expectedErrors: FAILED_REQUEST,
    run: async ({ page }) => {
      const { state } = await openList(page, "/clients?page=3");
      state.isMissingPage404 = true;
      await openAction(page, "Cliente 21", "Excluir");
      await click(page, "Excluir");
      await findRow(page, "Cliente 20").waitFor();
      await expectEqual(() => readPageText(page), "Página 2 de 2");
      await expectEqual(() => isFocused(findTitle(page)), true);
    },
  },
  {
    name: "o dialog fecha com a API, e a lista atualiza depois, sem roubar o foco",
    run: async ({ page }) => {
      const { state } = await openList(page);
      state.listDelayMs = LIST_DELAY_MS;
      await openAction(page, "Cliente 02", "Excluir");
      await click(page, "Excluir");
      await expectEqual(() => page.getByRole("alertdialog").count(), 0);
      await expectEqual(() => findRow(page, "Cliente 02").count(), 1);
      await expectEqual(() => isFocused(findTitle(page)), true);
      await expectEqual(() => findRow(page, "Cliente 02").count(), 0);
      await expectEqual(() => isFocused(findTitle(page)), true);
    },
  },
  {
    name: "excluir com falha: um aviso só, com o dialog aberto",
    expectedErrors: FAILED_REQUEST,
    run: async ({ page }) => {
      const { state } = await openList(page);
      state.writeStatus = 503;
      await openAction(page, "Cliente 02", "Excluir");
      await click(page, "Excluir");
      const dialog = page.getByRole("alertdialog");
      await expectEqual(() => dialog.getByRole("alert").count(), 1);
      await expectEqual(() => page.getByRole("alert").count(), 1);
      await expectEqual(() => countToasts(page), 0);
    },
  },
  {
    name: "erro de campo ao salvar aparece no campo, sem toast",
    width: 375,
    expectedErrors: FAILED_REQUEST,
    run: async ({ page }) => {
      const { state } = await openList(page);
      state.writeStatus = 422;
      await click(page, "Novo cliente");
      const dialog = page.getByRole("dialog");
      await dialog.getByLabel("Nome").fill("Ana");
      await dialog.getByLabel("E-mail").fill("ana@example.com");
      await dialog.getByRole("button", { name: "Salvar" }).click();
      await expectEqual(
        () => dialog.getByRole("alert").allTextContents(),
        ["E-mail já usado"],
      );
      await expectEqual(() => isFocused(dialog.getByLabel("E-mail")), true);
      await expectEqual(() => countToasts(page), 0);
    },
  },
  {
    name: "busca com a API fora do ar não mostra o total antigo",
    expectedErrors: FAILED_REQUEST,
    run: async ({ page }) => {
      const { state } = await openList(page);
      await expectEqual(() => readPageText(page), "Página 1 de 3");
      state.listStatus = 503;
      await findSearch(page).fill("cliente 1");
      const alert = page.getByText("Não foi possível carregar a lista.");
      await alert.waitFor({ timeout: OFFLINE_TIMEOUT_MS });
      await expectEqual(() => page.getByRole("navigation").count(), 0);
      state.listStatus = 200;
      await click(page, "Tentar de novo");
      await expectEqual(() => readPageText(page), "Página 1 de 1");
    },
  },
  {
    name: "clique duplo em Salvar faz uma chamada, e a edição aparece na lista",
    run: async ({ page }) => {
      const { state, calls } = await openList(page);
      state.writeDelayMs = 200;
      await openAction(page, "Cliente 03", "Editar");
      const dialog = page.getByRole("dialog");
      await expectEqual(
        () => dialog.getByLabel("Nome").inputValue(),
        "Cliente 03",
      );
      await dialog.getByLabel("Nome").fill("Bruno Exemplo");
      await dialog.getByRole("button", { name: "Salvar" }).dblclick();
      await expectEqual(() => dialog.count(), 0);
      await findRow(page, "Bruno Exemplo").waitFor();
      await expectEqual(async () => countCalls(calls, "PUT"), 1);
      await expectEqual(() => countToasts(page), 1);
    },
  },
  {
    name: "registro que outra pessoa excluiu: avisa e atualiza a lista",
    expectedErrors: FAILED_REQUEST,
    run: async ({ page }) => {
      const { state } = await openList(page);
      state.rows = state.rows.filter(({ id }) => id !== 2 && id !== 3);
      await openAction(page, "Cliente 02", "Excluir");
      await click(page, "Excluir");
      const removal = page.getByRole("alertdialog");
      await expectEqual(
        () => removal.getByRole("alert").allTextContents(),
        ["Este registro não existe mais."],
      );
      await click(page, "Cancelar");
      await expectEqual(() => findRow(page, "Cliente 02").count(), 0);
      await expectEqual(() => isFocused(findTitle(page)), true);
      await expectEqual(() => countToasts(page), 0);
    },
  },
  {
    name: "editar de novo logo depois de salvar não volta o dado antigo",
    run: async ({ page }) => {
      const { state, calls } = await openList(page);
      state.listDelayMs = LIST_DELAY_MS;
      const dialog = page.getByRole("dialog");
      await openAction(page, "Cliente 03", "Editar");
      await dialog.getByLabel("Nome").fill("Nome Novo");
      await dialog.getByRole("button", { name: "Salvar" }).click();
      await expectEqual(() => dialog.count(), 0);
      await page
        .getByRole("button", {
          name: /^Ações de cliente (Cliente 03|Nome Novo)$/,
        })
        .click();
      await page.getByRole("menuitem", { name: "Editar" }).click();
      await expectEqual(
        () => dialog.getByLabel("Nome").inputValue(),
        "Nome Novo",
      );
      await dialog.getByLabel("E-mail").fill("novo@example.com");
      await dialog.getByRole("button", { name: "Salvar" }).click();
      await expectEqual(() => dialog.count(), 0);
      await expectEqual(async () => countCalls(calls, "PUT"), 2);
      await expectEqual(async () => state.rows.find(({ id }) => id === 3), {
        id: 3,
        name: "Nome Novo",
        email: "novo@example.com",
        status: "active",
      });
    },
  },
  {
    name: "editar abre com o que outra pessoa gravou depois da lista",
    run: async ({ page }) => {
      const { state } = await openList(page);
      state.rows = state.rows.map((row) => {
        if (row.id !== 3) return row;
        return { ...row, name: "Nome de Outra Pessoa" };
      });
      await openAction(page, "Cliente 03", "Editar");
      const dialog = page.getByRole("dialog");
      await dialog.getByLabel("E-mail").fill("novo@example.com");
      await dialog.getByRole("button", { name: "Salvar" }).click();
      await findRow(page, "Nome de Outra Pessoa").waitFor();
      await expectEqual(
        async () => state.rows.find(({ id }) => id === 3)?.name,
        "Nome de Outra Pessoa",
      );
    },
  },
  {
    name: "editar com a API lenta abre na hora, e Esc desiste",
    width: 375,
    run: async ({ page }) => {
      const { state } = await openList(page);
      state.detailDelayMs = DETAIL_DELAY_MS;
      const dialog = page.getByRole("dialog");
      await openAction(page, "Cliente 03", "Editar");
      await findLoading(page).waitFor();
      await expectEqual(
        () => dialog.getByRole("heading").textContent(),
        "Editar cliente",
      );
      await checkBothWidths({ page, demo: page.locator("body") });
      await page.keyboard.press("Escape");
      await expectEqual(() => dialog.count(), 0);
      await openAction(page, "Cliente 04", "Editar");
      const name = dialog.getByLabel("Nome");
      await expectEqual(() => name.inputValue(), "Cliente 04");
      await dialog.getByRole("button", { name: "Cancelar" }).click();
      await expectEqual(() => dialog.count(), 0);
      await expectEqual(
        () =>
          isFocused(
            page.getByRole("button", { name: "Ações de cliente Cliente 04" }),
          ),
        true,
      );
      // Quem desistiu da espera e clicou em outra coisa não recebe o registro antigo por cima.
      await openAction(page, "Cliente 03", "Editar");
      await findLoading(page).waitFor();
      await page.keyboard.press("Escape");
      await expectEqual(() => dialog.count(), 0);
      await click(page, "Novo cliente");
      await expectEqual(() => name.inputValue(), "");
      await page.waitForTimeout(DETAIL_DELAY_MS);
      await expectEqual(() => name.inputValue(), "");
    },
  },
  ...READ_DELAYS_MS.flatMap((delayMs): IRecipeScenario[] => [
    ...["busca", "campo fora da barra", "campo focado por atalho"].map(
      (place): IRecipeScenario => ({
        name: `editar e digitar durante a espera de ${delayMs} ms não muda o registro: ${place}`,
        run: async ({ page }) => {
          const { state, calls } = await openList(page);
          await addHeaderField(page);
          state.detailDelayMs = delayMs;
          const header = page.getByLabel("Buscar no sistema");
          const clickSearch = await findPlace(page, findSearch(page));
          const clickHeader = await findPlace(page, header);
          await openAction(page, "Cliente 03", "Editar");
          await page.waitForTimeout(REACTION_MS);
          if (place === "busca") await clickSearch();
          if (place === "campo fora da barra") await clickHeader();
          if (place === "campo focado por atalho") {
            await header.evaluate((element) => element.focus());
          }
          await page.keyboard.type("cliente 1", { delay: TYPING_DELAY_MS });
          await page.keyboard.press("Enter");
          await page.waitForTimeout(SETTLE_MS);
          await expectEqual(async () => countCalls(calls, "PUT"), 0);
          const name = page.getByRole("dialog").getByLabel("Nome");
          if ((await name.count()) > 0) {
            await expectEqual(() => name.inputValue(), "Cliente 03");
          }
        },
      }),
    ),
    {
      name: `editar e clicar em outra linha durante a espera de ${delayMs} ms edita a outra`,
      run: async ({ page }) => {
        const { state, calls } = await openList(page);
        state.detailDelayMs = delayMs;
        const other = page.getByRole("button", {
          name: "Ações de cliente Cliente 04",
        });
        const dialog = page.getByRole("dialog");
        const clickOther = await findPlace(page, other);
        await openAction(page, "Cliente 03", "Editar");
        await page.waitForTimeout(REACTION_MS);
        await clickOther();
        await expectEqual(() => dialog.count(), 0);
        await openAction(page, "Cliente 04", "Editar");
        const name = dialog.getByLabel("Nome");
        await expectEqual(() => name.inputValue(), "Cliente 04");
        await page.waitForTimeout(delayMs);
        await expectEqual(() => name.inputValue(), "Cliente 04");
        await expectEqual(async () => countCalls(calls, "PUT"), 0);
      },
    },
    {
      name: `editar e mudar de página durante a espera de ${delayMs} ms desiste da edição`,
      run: async ({ page }) => {
        const { state, calls } = await openList(page);
        state.detailDelayMs = delayMs;
        const next = page.getByRole("button", { name: "Próxima página" });
        const dialog = page.getByRole("dialog");
        const clickNext = await findPlace(page, next);
        await openAction(page, "Cliente 03", "Editar");
        await page.waitForTimeout(REACTION_MS);
        await clickNext();
        await expectEqual(() => dialog.count(), 0);
        await next.click();
        await expectEqual(() => readPageText(page), "Página 2 de 3");
        await page.waitForTimeout(SETTLE_MS);
        await expectEqual(() => dialog.count(), 0);
        await expectEqual(async () => countCalls(calls, "PUT"), 0);
      },
    },
    {
      name: `editar pelo teclado, no menu da linha, com espera de ${delayMs} ms: foco no primeiro campo`,
      run: async ({ page }) => {
        const { state, calls } = await openList(page);
        state.detailDelayMs = delayMs;
        const menu = page.getByRole("button", {
          name: "Ações de cliente Cliente 03",
        });
        const dialog = page.getByRole("dialog");
        await menu.press("Enter");
        const item = page.getByRole("menuitem", { name: "Editar" });
        await expectEqual(() => isFocused(item), true);
        await page.keyboard.press("Enter");
        await findLoading(page).waitFor();
        const width = (await dialog.boundingBox())?.width;
        const name = dialog.getByLabel("Nome");
        await expectEqual(() => isFocused(name), true);
        await expectEqual(() => name.inputValue(), "Cliente 03");
        await page.waitForTimeout(REACTION_MS);
        await expectEqual(() => isFocused(name), true);
        await expectEqual(async () => {
          const box = await dialog.boundingBox();
          return (
            width !== undefined && Math.abs(Number(box?.width) - width) < 30
          );
        }, true);
        await page.keyboard.type("Rascunho");
        await page.keyboard.press("Escape");
        await click(page, "Descartar");
        await expectEqual(() => dialog.count(), 0);
        await expectEqual(() => isFocused(menu), true);
        await expectEqual(async () => countCalls(calls, "PUT"), 0);
      },
    },
  ]),
  {
    name: "editar com a API fora do ar avisa, e o dialog fecha",
    expectedErrors: FAILED_REQUEST,
    run: async ({ page }) => {
      const { state } = await openList(page);
      state.detailStatus = 503;
      await openAction(page, "Cliente 03", "Editar");
      await expectEqual(() => countToasts(page), 1);
      await expectEqual(() => page.getByRole("dialog").count(), 0);
      await expectEqual(
        () =>
          isFocused(
            page.getByRole("button", { name: "Ações de cliente Cliente 03" }),
          ),
        true,
      );
      state.detailStatus = 200;
      await openAction(page, "Cliente 03", "Editar");
      await page.getByRole("dialog").getByLabel("Nome").waitFor();
    },
  },
  {
    name: "editar o que outra pessoa já excluiu: avisa e atualiza a lista",
    expectedErrors: FAILED_REQUEST,
    run: async ({ page }) => {
      const { state } = await openList(page);
      state.rows = state.rows.filter(({ id }) => id !== 3);
      await openAction(page, "Cliente 03", "Editar");
      await expectEqual(
        () => page.locator("[data-sonner-toast]").allInnerTexts(),
        ["Este registro não existe mais."],
      );
      await expectEqual(() => findRow(page, "Cliente 03").count(), 0);
      await expectEqual(() => page.getByRole("dialog").count(), 0);
      await expectEqual(() => isFocused(findTitle(page)), true);
    },
  },
  {
    name: "salvar o que outra pessoa excluiu com o dialog aberto: avisa e atualiza a lista",
    expectedErrors: FAILED_REQUEST,
    run: async ({ page }) => {
      const { state } = await openList(page);
      await openAction(page, "Cliente 03", "Editar");
      const dialog = page.getByRole("dialog");
      await dialog.getByLabel("Nome").waitFor();
      state.rows = state.rows.filter(({ id }) => id !== 3);
      await dialog.getByLabel("Nome").fill("Bruno Exemplo");
      await dialog.getByRole("button", { name: "Salvar" }).click();
      await expectEqual(
        () => dialog.getByRole("alert").allTextContents(),
        ["Este registro não existe mais."],
      );
      await dialog.getByRole("button", { name: "Cancelar" }).click();
      await click(page, "Descartar");
      await expectEqual(() => dialog.count(), 0);
      await expectEqual(() => findRow(page, "Cliente 03").count(), 0);
      await expectEqual(() => isFocused(findTitle(page)), true);
    },
  },
  ...(["light", "dark"] as const).map((colorScheme): IRecipeScenario => ({
    name: `375 e 1280 px sem rolagem lateral, tema ${colorScheme}`,
    width: 375,
    colorScheme,
    run: async ({ page }) => {
      await openList(page);
      const demo = page.locator("body");
      await checkBothWidths({ page, demo });
      await page.setViewportSize({ width: 375, height: 900 });
      await click(page, "Novo cliente");
      await page.getByRole("dialog").waitFor();
      await checkBothWidths({ page, demo });
    },
  })),
  {
    name: "clicar em um link com a busca ainda por enviar abre a página do link",
    run: async ({ page }) => {
      await openList(page);
      await addReportLink(page);
      await findSearch(page).pressSequentially("cliente", { delay: 10 });
      await page.getByRole("link", { name: "Relatório" }).click();
      await page.getByRole("heading", { name: "Relatório" }).waitFor();
      await expectEqual(async () => readAddress(page), "/report");
      await page.goBack();
      await expectEqual(() => findSearch(page).inputValue(), "cliente");
    },
  },
  {
    name: "link interno que muda só a busca: a lista acompanha, e Voltar volta",
    frameworks: ["next"],
    run: async ({ page }) => {
      await openList(page);
      await page.getByRole("link", { name: "Página 3" }).click();
      await expectEqual(() => readStatus(page), "Mostrando 21 a 21 de 21");
      await expectEqual(async () => readAddress(page), "/clients?page=3");
      await page.goBack();
      await expectEqual(() => readPageText(page), "Página 1 de 3");
      await click(page, "Próxima página");
      await page.getByRole("link", { name: "Página 3" }).click();
      await expectEqual(() => readPageText(page), "Página 3 de 3");
      await page.goBack();
      await expectEqual(() => readPageText(page), "Página 2 de 3");
      await page.reload();
      await expectEqual(() => readPageText(page), "Página 2 de 3");
      await page.goBack();
      await expectEqual(() => readPageText(page), "Página 1 de 3");
    },
  },
];

export const fixtures: IRecipeModule["fixtures"] = {
  vite: {
    "src/routes/report.tsx": `import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/report")({
  loader: () => new Promise((resolve) => setTimeout(resolve, 1500, null)),
  component: () => <h1>Relatório</h1>,
});
`,
  },
  next: {
    // Lenta de propósito: a navegação fica pendente enquanto o servidor responde.
    "src/app/report/page.tsx": `import { connection } from "next/server";

export default async function Page() {
  await connection();
  await new Promise((resolve) => setTimeout(resolve, 1500));
  return <h1>Relatório</h1>;
}
`,
    "src/app/clients/layout.tsx": `import Link from "next/link";
import type { PropsWithChildren } from "react";

export default function Layout({ children }: PropsWithChildren) {
  return (
    <>
      <Link href="/clients?page=3">Página 3</Link>
      <Link href="/report">Relatório</Link>
      {children}
    </>
  );
}
`,
  },
};
