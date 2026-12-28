import type { Locator, Page } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import { expectEqual, findState, isFocused } from "../../scripts/e2e.util.ts";

const HISTORY_MS = 300;
const SORTED_HASH = "#/?ordem=nome";

const findRoutes = (demo: Locator) =>
  findState(demo, "Com TanStack Router: edite e tente sair");
const findQuestion = (page: Page) =>
  page.getByRole("alertdialog", { name: "Sair sem salvar?" });
const readHash = (page: Page) => page.evaluate(() => window.location.hash);

async function openEdit(demo: Locator) {
  const routes = findRoutes(demo);
  await routes.getByRole("link", { name: "Editar contato" }).click();
  const name = routes.getByLabel("Nome");
  await name.waitFor();
  return { routes, name, list: routes.getByText("Lista de contatos") };
}

// Lista, lista ordenada, editar: há duas páginas para trás.
async function openDeepEdit(demo: Locator) {
  const order = findRoutes(demo).getByRole("link", {
    name: "Ordenar por nome",
  });
  await order.click();
  await expectEqual(() => readHash(demo.page()), SORTED_HASH);
  const edit = await openEdit(demo);
  await edit.name.fill("Ana Nova");
  return edit;
}

async function goBackTwice(page: Page) {
  await page.evaluate(() => window.history.back());
  await findQuestion(page).waitFor();
  await page.evaluate(() => window.history.back());
  // O histórico desfaz a segunda volta sem avisar a página.
  await page.waitForTimeout(HISTORY_MS);
}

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

export const scenarios: IE2eScenario[] = [
  {
    name: "link com alteração pergunta: continuar fica, e sair vai",
    width: 375,
    run: async ({ page, demo }) => {
      const { routes, name, list } = await openEdit(demo);
      const question = findQuestion(page);
      const back = routes.getByRole("link", { name: "Voltar para a lista" });
      await name.fill("Ana Nova");
      await back.click();
      await question.waitFor();
      await checkView({ page, demo });
      await question
        .getByRole("button", { name: "Continuar editando" })
        .click();
      await expectEqual(() => question.count(), 0);
      await expectEqual(() => name.inputValue(), "Ana Nova");
      await expectEqual(() => readHash(page), "#/editar");
      await expectEqual(() => isFocused(back), true);

      // Aba na mesma rota: o formulário não desmonta, e o texto fica.
      await routes.getByRole("link", { name: "Aba Histórico" }).click();
      await expectEqual(() => readHash(page), "#/editar?aba=historico");
      await expectEqual(() => question.count(), 0);
      await expectEqual(() => name.inputValue(), "Ana Nova");

      await back.click();
      await question.getByRole("button", { name: "Sair sem salvar" }).click();
      await list.waitFor();
      await expectEqual(() => readHash(page), "#/");
    },
  },
  {
    name: "sem alteração, ou com ela desfeita, sai sem perguntar",
    run: async ({ page, demo }) => {
      const { routes, name, list } = await openEdit(demo);
      await name.fill("Ana Nova");
      await name.fill("Ana Exemplo");
      await routes.getByRole("link", { name: "Voltar para a lista" }).click();
      await list.waitFor();
      await expectEqual(() => findQuestion(page).count(), 0);
    },
  },
  {
    name: "botão Voltar do navegador pergunta, e continuar mantém o endereço",
    run: async ({ page, demo }) => {
      const { name, list } = await openEdit(demo);
      const question = findQuestion(page);
      await name.fill("Ana Nova");
      await page.evaluate(() => window.history.back());
      await question
        .getByRole("button", { name: "Continuar editando" })
        .click();
      await expectEqual(() => question.count(), 0);
      await expectEqual(() => readHash(page), "#/editar");
      await expectEqual(() => name.inputValue(), "Ana Nova");
      await page.evaluate(() => window.history.back());
      await question.getByRole("button", { name: "Sair sem salvar" }).click();
      await list.waitFor();
    },
  },
  {
    name: "sair durante o envio pergunta, e o texto continua se ele falhar",
    run: async ({ page, demo }) => {
      const { routes, name } = await openEdit(demo);
      await name.fill("Ana Nova");
      await routes.getByRole("button", { name: "Salvar com erro" }).click();
      await routes.getByRole("link", { name: "Voltar para a lista" }).click();
      await findQuestion(page)
        .getByRole("button", { name: "Continuar editando" })
        .click();
      await routes.getByText("Não foi possível salvar").waitFor();
      await expectEqual(() => name.inputValue(), "Ana Nova");
    },
  },
  {
    name: "sair durante o envio que dá certo: a pergunta fecha com o formulário",
    run: async ({ page, demo }) => {
      const question = findQuestion(page);
      const { routes, name, list } = await openEdit(demo);
      await name.fill("Ana Nova");
      await routes.getByRole("button", { name: "Salvar", exact: true }).click();
      await routes.getByRole("link", { name: "Voltar para a lista" }).click();
      await question.waitFor();
      await list.waitFor();
      await expectEqual(() => question.count(), 0);
      await expectEqual(() => readHash(page), "#/");

      // A próxima pergunta não ficou presa pela que fechou sozinha.
      await openEdit(demo);
      await name.fill("Ana Nova");
      await routes.getByRole("link", { name: "Voltar para a lista" }).click();
      await question.getByRole("button", { name: "Sair sem salvar" }).click();
      await list.waitFor();
    },
  },
  {
    name: "Voltar do navegador durante o envio que dá certo: fecha, e o próximo Voltar anda",
    run: async ({ page, demo }) => {
      const question = findQuestion(page);
      const { routes, name, list } = await openDeepEdit(demo);
      for (const label of ["Salvar", "Salvar e sair sem perguntar"]) {
        await name.fill("Ana Nova");
        await routes.getByRole("button", { name: label, exact: true }).click();
        await page.evaluate(() => window.history.back());
        await question.waitFor();
        await list.waitFor();
        await expectEqual(() => question.count(), 0);
        await expectEqual(() => readHash(page), "#/");
        await openEdit(demo);
        await page.evaluate(() => window.history.back());
        await list.waitFor();
        await expectEqual(() => readHash(page), "#/");
        await openEdit(demo);
      }
    },
  },
  {
    name: "pergunta na fila de outra confirmação sai junto com o formulário",
    run: async ({ page, demo }) => {
      const { routes, name, list } = await openDeepEdit(demo);
      await name.fill("Ana Nova");
      await routes.getByRole("button", { name: "Excluir contato" }).click();
      const removal = page.getByRole("alertdialog", {
        name: "Excluir o contato?",
      });
      await removal.getByRole("button", { name: "Excluir" }).click();
      await page.evaluate(() => window.history.back());
      await list.waitFor();
      await expectEqual(() => removal.count(), 0);
      await page.waitForTimeout(HISTORY_MS);
      await expectEqual(() => findQuestion(page).count(), 0);
    },
  },
  {
    name: "Voltar de novo com a pergunta aberta: sair sai",
    run: async ({ page, demo }) => {
      const { list } = await openDeepEdit(demo);
      await goBackTwice(page);
      await findQuestion(page)
        .getByRole("button", { name: "Sair sem salvar" })
        .click();
      await list.waitFor();
      await expectEqual(() => readHash(page), SORTED_HASH);
    },
  },
  {
    name: "Voltar de novo com a pergunta aberta: continuar mantém tela e endereço",
    run: async ({ page, demo }) => {
      const { name, list } = await openDeepEdit(demo);
      const question = findQuestion(page);
      await goBackTwice(page);
      await question
        .getByRole("button", { name: "Continuar editando" })
        .click();
      await expectEqual(() => question.count(), 0);
      await expectEqual(() => readHash(page), "#/editar");
      await expectEqual(() => name.inputValue(), "Ana Nova");
      // O próximo Voltar ainda pergunta, e ainda sai.
      await page.evaluate(() => window.history.back());
      await question.getByRole("button", { name: "Sair sem salvar" }).click();
      await list.waitFor();
      await expectEqual(() => readHash(page), SORTED_HASH);
    },
  },
  {
    name: "Voltar de novo para a mesma rota mantém o texto, e sair sai",
    run: async ({ page, demo }) => {
      const { routes, name, list } = await openEdit(demo);
      await routes.getByRole("link", { name: "Voltar para a lista" }).click();
      await list.waitFor();
      await openEdit(demo);
      await name.fill("Ana Nova");
      await goBackTwice(page);
      await expectEqual(() => name.inputValue(), "Ana Nova");
      await findQuestion(page)
        .getByRole("button", { name: "Sair sem salvar" })
        .click();
      await list.waitFor();
      await expectEqual(() => name.count(), 0);
    },
  },
  {
    name: "depois de salvar não pergunta, com mutateAsync e com mutate",
    run: async ({ page, demo }) => {
      for (const label of ["Salvar", "Salvar com mutate"]) {
        const { routes, name, list } = await openEdit(demo);
        await name.fill("Ana Nova");
        await routes.getByRole("button", { name: label, exact: true }).click();
        await list.waitFor();
        await expectEqual(() => findQuestion(page).count(), 0);
      }
    },
  },
  {
    name: "salvar com erro continua protegido",
    run: async ({ page, demo }) => {
      const { routes, name } = await openEdit(demo);
      await name.fill("Ana Nova");
      await routes.getByRole("button", { name: "Salvar com erro" }).click();
      await routes.getByText("Não foi possível salvar").waitFor();
      await routes.getByRole("link", { name: "Voltar para a lista" }).click();
      await findQuestion(page).waitFor();
      await page.keyboard.press("Escape");
      await expectEqual(() => name.inputValue(), "Ana Nova");
    },
  },
  {
    name: "fechar ou recarregar a aba avisa só com alteração, com e sem router",
    run: async ({ page, demo }) => {
      const { routes, name } = await openEdit(demo);
      await name.fill("Ana Nova");
      await expectEqual(() => reloadAndStay(page), "beforeunload");
      await expectEqual(() => name.inputValue(), "Ana Nova");
      await routes.getByRole("button", { name: "Salvar com mutate" }).click();
      await routes.getByText("Lista de contatos").waitFor();

      const note = demo.getByLabel("Anotação");
      await note.fill("Ligar amanhã");
      await expectEqual(() => reloadAndStay(page), "beforeunload");
      await demo.getByRole("button", { name: "Guardar" }).click();
      let dialogCount = 0;
      page.on("dialog", async (dialog) => {
        dialogCount += 1;
        await dialog.accept();
      });
      await page.reload();
      await expectEqual(() => note.inputValue(), "");
      await expectEqual(() => Promise.resolve(dialogCount), 0);
    },
  },
];
