import type { Locator, Page } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import {
  expectEqual,
  findState,
  isFocused,
  readOutput,
} from "../../scripts/e2e.util.ts";

const REPEATED_PRESSES = 8;
const PRESS_INTERVAL_MS = 50;
// Mais que a animação de saída do dialog.
const EXIT_MS = 400;
// Mais que a busca da demo.
const LOADED_MS = 1200;
const TYPING_DELAY_MS = 90;

const findMain = (demo: Locator) =>
  findState(demo, "Criar e editar no mesmo dialog");
const findLoading = (demo: Locator) =>
  findState(demo, "Buscar o registro ao abrir");
const findDialog = (page: Page) => page.getByRole("dialog");
const findQuestion = (page: Page) =>
  page.getByRole("alertdialog", { name: "Descartar alterações?" });

export const scenarios: IE2eScenario[] = [
  {
    name: "Enter repetido com API rápida salva uma vez, também durante a saída",
    run: async ({ page, demo }) => {
      const edit = findMain(demo).getByRole("button", {
        name: "Editar Ana Exemplo",
      });
      await edit.click();
      const dialog = findDialog(page);
      await dialog.getByLabel("E-mail").fill("rapido@example.com");
      // Com o dialog fora da tela, o Enter abriria outro pelo botão que recebeu o foco.
      const blocker = await page.evaluateHandle(() => {
        const controller = new AbortController();
        document.addEventListener(
          "click",
          (event) => {
            const { target } = event;
            if (!(target instanceof Element)) return;
            if (!target.closest('[role="dialog"]')) event.stopPropagation();
          },
          { capture: true, signal: controller.signal },
        );
        return controller;
      });
      for (let press = 0; press < REPEATED_PRESSES; press += 1) {
        await page.keyboard.press("Enter");
        await page.waitForTimeout(PRESS_INTERVAL_MS);
      }
      await expectEqual(() => dialog.count(), 0);
      await blocker.evaluate((controller) => controller.abort());
      await expectEqual(
        async () => (await readOutput(demo, "Contatos salvos")).length,
        1,
      );
      // A marca de salvo é da abertura, e não do dialog.
      await edit.click();
      await dialog.getByRole("button", { name: "Salvar" }).click();
      await expectEqual(
        async () => (await readOutput(demo, "Contatos salvos")).length,
        2,
      );
    },
  },
  {
    name: "erro de campo que a tela não mostra aparece acima dos botões",
    width: 375,
    run: async ({ page, demo }) => {
      await demo.getByRole("button", { name: "Cadastro rápido" }).click();
      const dialog = findDialog(page);
      const save = dialog.getByRole("button", { name: "Salvar" });
      await save.click();
      await expectEqual(
        () => dialog.getByRole("alert").allTextContents(),
        ["Informe o nome", "Falta o código do contato"],
      );
      await dialog.getByLabel("Nome").fill("Carla");
      await save.click();
      await expectEqual(
        () => dialog.getByRole("alert").allTextContents(),
        ["Falta o código do contato"],
      );
    },
  },
  {
    name: "openWith dentro do onSubmit abre o próximo, e o último fecha",
    run: async ({ page, demo }) => {
      const start = demo.getByRole("button", { name: "Conferir todos" });
      await start.click();
      const dialog = findDialog(page);
      const save = dialog.getByRole("button", { name: "Salvar" });
      await save.click();
      await dialog.getByText("Contato 2 de 2").waitFor();
      await page.waitForTimeout(EXIT_MS);
      await expectEqual(() => dialog.getAttribute("data-state"), "open");
      await expectEqual(
        () => dialog.getByLabel("Nome").inputValue(),
        "Bruno Exemplo",
      );
      await save.click();
      await expectEqual(() => dialog.count(), 0);
      await expectEqual(
        () => readOutput(demo, "Conferidos"),
        ["Ana Exemplo", "Bruno Exemplo"],
      );
      await expectEqual(() => isFocused(start), true);
    },
  },
  {
    name: "abrir A, fechar e abrir B logo em seguida mostra B",
    run: async ({ page, demo }) => {
      const main = findMain(demo);
      const editA = main.getByRole("button", { name: "Editar Ana Exemplo" });
      const editB = main.getByRole("button", { name: "Editar Bruno Exemplo" });
      const dialog = findDialog(page);
      await editA.click();
      await expectEqual(
        () => dialog.getByLabel("Nome").inputValue(),
        "Ana Exemplo",
      );
      await page.keyboard.press("Escape");
      // Sem esperar a animação de saída, que ainda mostra A.
      await editB.dispatchEvent("click");
      await expectEqual(
        () => dialog.getByLabel("Nome").inputValue(),
        "Bruno Exemplo",
      );
      await expectEqual(
        () => dialog.getByRole("combobox", { name: "Cidade" }).textContent(),
        "João Pessoa",
      );
      await page.keyboard.press("Escape");
      await expectEqual(() => dialog.count(), 0);
      await main.getByRole("button", { name: "Novo contato" }).click();
      await expectEqual(() => dialog.getByLabel("Nome").inputValue(), "");
    },
  },
  {
    name: "fechar com alteração pergunta; continuar mantém, e descartar fecha",
    width: 375,
    run: async ({ page, demo }) => {
      const edit = findMain(demo).getByRole("button", {
        name: "Editar Ana Exemplo",
      });
      const dialog = findDialog(page);
      const question = findQuestion(page);
      const name = dialog.getByLabel("Nome");
      await edit.click();
      await name.fill("Ana Nova");
      await page.keyboard.press("Escape");
      await question
        .getByRole("button", { name: "Continuar editando" })
        .click();
      await expectEqual(() => question.count(), 0);
      await expectEqual(() => name.inputValue(), "Ana Nova");
      await expectEqual(() => isFocused(name), true);

      // Desfeita a alteração, não há o que perguntar.
      await name.fill("Ana Exemplo");
      await dialog.getByRole("button", { name: "Cancelar" }).click();
      await expectEqual(() => dialog.count(), 0);
      await expectEqual(() => question.count(), 0);

      await edit.click();
      await name.fill("Ana Nova");
      await dialog.getByRole("button", { name: "Fechar" }).click();
      await question.getByRole("button", { name: "Descartar" }).click();
      await expectEqual(() => dialog.count(), 0);
      await expectEqual(() => question.count(), 0);
      await expectEqual(() => isFocused(edit), true);
      await edit.click();
      await expectEqual(() => name.inputValue(), "Ana Exemplo");
      await expectEqual(() => readOutput(demo, "Contatos salvos"), []);
    },
  },
  {
    name: "Esc antes de o menu que abriu acabar de sair: continuar mantém o foco no dialog",
    run: async ({ page, demo }) => {
      // O menu devolve o foco ao botão dele quando a saída acaba: aqui, com a pergunta também saindo.
      await page.addStyleTag({
        content: `[role="menu"][data-state="closed"] { animation-duration: 1500ms !important; }
          [role="alertdialog"][data-state="closed"] { animation-duration: 2500ms !important; }`,
      });
      const menu = findMain(demo).getByRole("button", {
        name: "Editar pelo menu",
      });
      const name = findDialog(page).getByLabel("Nome");
      await menu.press("Enter");
      const item = page.getByRole("menuitem", { name: "Ana Exemplo" });
      await expectEqual(() => isFocused(item), true);
      await page.keyboard.press("Enter");
      await expectEqual(() => isFocused(name), true);
      await page.keyboard.type("x");
      await page.keyboard.press("Escape");
      const keep = findQuestion(page).getByRole("button", {
        name: "Continuar editando",
      });
      await expectEqual(() => isFocused(keep), true);
      await page.keyboard.press("Enter");
      await expectEqual(() => page.locator('[role="menu"]').count(), 0);
      await expectEqual(() => page.locator('[role="alertdialog"]').count(), 0);
      await expectEqual(() => isFocused(name), true);
    },
  },
  {
    name: "falha ao salvar mantém aberto, com os dados; salvar não pergunta",
    run: async ({ page, demo }) => {
      const edit = findMain(demo).getByRole("button", {
        name: "Editar Ana Exemplo",
      });
      await edit.click();
      const dialog = findDialog(page);
      const email = dialog.getByLabel("E-mail");
      const save = dialog.getByRole("button", { name: "Salvar" });
      await email.fill("usado@example.com");
      await save.click();
      await dialog.getByText("E-mail já cadastrado").waitFor();
      await expectEqual(() => isFocused(email), true);
      await expectEqual(() => email.inputValue(), "usado@example.com");

      await email.fill("erro@example.com");
      await save.click();
      await dialog.getByText("Serviço fora do ar. Tente de novo.").waitFor();
      await expectEqual(() => email.inputValue(), "erro@example.com");
      await checkView({ page, demo });

      await email.fill("ana.nova@example.com");
      await email.press("Enter");
      // Salvando: nem Esc nem Cancelar fecham, e ninguém pergunta.
      await dialog.getByRole("button", { name: "Salvando..." }).waitFor();
      await page.keyboard.press("Escape");
      await dialog.getByRole("button", { name: "Cancelar" }).click();
      await expectEqual(() => dialog.getAttribute("data-state"), "open");
      await expectEqual(() => dialog.count(), 0);
      await expectEqual(() => findQuestion(page).count(), 0);
      await expectEqual(() => isFocused(edit), true);
      await expectEqual(
        () => readOutput(demo, "Contatos salvos"),
        [
          {
            id: "contact-1",
            name: "Ana Exemplo",
            email: "ana.nova@example.com",
            city: "c-1",
            startDay: "2026-03-10",
          },
        ],
      );
    },
  },
  {
    name: "combobox e data funcionam dentro, e Esc na lista não fecha o dialog",
    width: 375,
    run: async ({ page, demo }) => {
      await findMain(demo)
        .getByRole("button", { name: "Novo contato" })
        .click();
      const dialog = findDialog(page);
      await expectEqual(() => isFocused(dialog.getByLabel("Nome")), true);
      await page.keyboard.press("Enter");
      await expectEqual(
        () => dialog.getByRole("alert").allTextContents(),
        [
          "Informe o nome",
          "E-mail inválido",
          "Escolha a cidade",
          "Informe a data de início",
        ],
      );
      await dialog.getByLabel("Nome").fill("Carla Exemplo");
      await dialog.getByLabel("E-mail").fill("carla@example.com");
      const city = dialog.getByRole("combobox", { name: "Cidade" });
      await city.click();
      await expectEqual(() => page.getByRole("listbox").count(), 1);
      await page.keyboard.press("Escape");
      await expectEqual(() => page.getByRole("listbox").count(), 0);
      await expectEqual(() => findQuestion(page).count(), 0);
      await city.click();
      await page.getByRole("option", { name: "Maceió" }).click();
      await dialog.getByLabel("Início").pressSequentially("10032026");
      await checkView({ page, demo });
      await dialog.getByRole("button", { name: "Salvar" }).click();
      await expectEqual(() => dialog.count(), 0);
      await expectEqual(
        () => readOutput(demo, "Contatos salvos"),
        [
          {
            id: "contact-novo",
            name: "Carla Exemplo",
            email: "carla@example.com",
            city: "c-3",
            startDay: "2026-03-10",
          },
        ],
      );
    },
  },
  {
    name: "dentro de outro formulário, salvar e Enter não enviam o de fora",
    run: async ({ page, demo }) => {
      const nested = findState(demo, "Dentro de outro formulário");
      const dialog = findDialog(page);
      await nested.getByRole("button", { name: "Editar Ana Exemplo" }).click();
      await dialog.getByRole("button", { name: "Salvar" }).click();
      await expectEqual(
        () => readOutput(demo, "Contatos salvos no de dentro"),
        1,
      );
      await expectEqual(() => dialog.count(), 0);
      await nested.getByRole("button", { name: "Editar Ana Exemplo" }).click();
      await dialog.getByLabel("Nome").press("Enter");
      await expectEqual(
        () => readOutput(demo, "Contatos salvos no de dentro"),
        2,
      );
      await expectEqual(() => dialog.count(), 0);
      await expectEqual(() => readOutput(demo, "Envios do de fora"), 0);
      await nested.getByRole("button", { name: "Enviar o de fora" }).click();
      await expectEqual(() => readOutput(demo, "Envios do de fora"), 1);
    },
  },
  {
    name: "abre no clique, com o foco preso, e o leva ao primeiro campo quando o registro chega",
    width: 375,
    run: async ({ page, demo }) => {
      const edit = findLoading(demo).getByRole("button", {
        name: "Buscar Ana Exemplo",
      });
      await edit.press("Enter");
      const dialog = findDialog(page);
      await dialog.getByText("Carregando...").waitFor();
      await expectEqual(() => isFocused(dialog), true);
      await page.waitForTimeout(EXIT_MS);
      await checkView({ page, demo });
      const loadingBox = await dialog.boundingBox();
      const name = dialog.getByLabel("Nome");
      await expectEqual(() => isFocused(name), true);
      await expectEqual(() => name.inputValue(), "Ana Exemplo");
      await expectEqual(
        async () => (await dialog.boundingBox())?.width,
        loadingBox?.width,
      );
      // O texto chega selecionado, como na abertura com o registro em mãos.
      await page.keyboard.type("Ana Nova");
      await expectEqual(() => name.inputValue(), "Ana Nova");
      await page.keyboard.press("Escape");
      await findQuestion(page)
        .getByRole("button", { name: "Descartar" })
        .click();
      await expectEqual(() => dialog.count(), 0);
      await expectEqual(() => isFocused(edit), true);
    },
  },
  {
    name: "Esc durante a espera fecha, e o registro que chega depois não abre nem troca o outro",
    run: async ({ page, demo }) => {
      const edit = findLoading(demo).getByRole("button", {
        name: "Buscar Ana Exemplo",
      });
      const dialog = findDialog(page);
      await edit.click();
      await dialog.waitFor();
      await page.keyboard.press("Escape");
      await expectEqual(() => dialog.count(), 0);
      await expectEqual(() => isFocused(edit), true);
      await findLoading(demo)
        .getByRole("button", { name: "Buscar Bruno Exemplo" })
        .click();
      const name = dialog.getByLabel("Nome");
      await name.waitFor();
      await page.waitForTimeout(LOADED_MS);
      await expectEqual(() => name.inputValue(), "Bruno Exemplo");
      await dialog.getByRole("button", { name: "Cancelar" }).click();
      await expectEqual(() => dialog.count(), 0);
      await edit.click();
      await dialog.waitFor();
      await page.keyboard.press("Escape");
      await page.waitForTimeout(LOADED_MS);
      await expectEqual(() => dialog.count(), 0);
    },
  },
  {
    name: "digitar durante a espera não muda nem salva o registro",
    run: async ({ page, demo }) => {
      const state = findLoading(demo);
      const dialog = findDialog(page);
      await state.getByRole("button", { name: "Buscar Ana Exemplo" }).click();
      await dialog.waitFor();
      // Como um atalho de teclado que leva à busca: o dialog segura o foco.
      await state.getByLabel("Buscar contato").focus();
      await page.keyboard.type("contato 1 novo", { delay: TYPING_DELAY_MS });
      await page.keyboard.press("Enter");
      const name = dialog.getByLabel("Nome");
      await expectEqual(() => name.inputValue(), "Ana Exemplo");
      await page.waitForTimeout(LOADED_MS);
      await expectEqual(() => readOutput(state, "Nomes salvos"), []);
      await page.keyboard.press("Escape");
      await expectEqual(() => dialog.count(), 0);
      await expectEqual(() => findQuestion(page).count(), 0);
    },
  },
  {
    name: "a busca que falha fecha, e o foco vai para onde a tela mandou",
    run: async ({ page, demo }) => {
      const state = findLoading(demo);
      const gone = state.getByRole("button", { name: "Buscar Caio Exemplo" });
      await gone.click();
      const dialog = findDialog(page);
      await dialog.waitFor();
      await expectEqual(() => dialog.count(), 0);
      await expectEqual(() => gone.count(), 0);
      await state.getByText("O contato não existe mais.").waitFor();
      await expectEqual(
        () => isFocused(state.getByText("Contatos", { exact: true })),
        true,
      );
    },
  },
];
