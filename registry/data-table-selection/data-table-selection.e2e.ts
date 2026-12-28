import type { Locator } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import {
  expectEqual,
  findState,
  isFocused,
  readOutput,
} from "../../scripts/e2e.util.ts";

const MAIN = "Marcar, trocar de página e agir em massa";
const SERVER = "Com a página vindo da API";
const ANSWERS = "Resposta null, redirect() e permissão que muda";
const ANSWERS_OUTPUT = "Marcados entre os recentes";

const findPageBox = (state: Locator) =>
  state.locator("thead").getByRole("checkbox");
const findRowBox = (state: Locator, code: string) =>
  state.getByRole("checkbox", { name: `Marcar pedido ${code}` });
const readCheck = (box: Locator) => box.getAttribute("aria-checked");
const readCount = (state: Locator) =>
  state.getByRole("status").first().textContent();
const readSelectedRows = (state: Locator) =>
  state.locator('tbody tr[data-state="selected"]').count();
const readMarked = async (demo: Locator) =>
  (await readOutput(demo, "Marcados")).length;

export const scenarios: IE2eScenario[] = [
  {
    name: "a caixa, a linha e o cabeçalho mudam juntos, e a seleção sobrevive à página",
    run: async ({ demo }) => {
      const state = findState(demo, MAIN);
      const pageBox = findPageBox(state);
      const box = findRowBox(state, "PED-1002");
      await box.press("Space");
      await expectEqual(() => readCheck(box), "true");
      await expectEqual(() => readSelectedRows(state), 1);
      await expectEqual(() => readCheck(pageBox), "mixed");
      await expectEqual(
        () => readCount(state),
        "1 linha marcada, somando todas as páginas",
      );
      await box.press("Space");
      await expectEqual(() => readCheck(box), "false");
      await expectEqual(() => readSelectedRows(state), 0);
      await box.press("Space");

      await state.getByRole("button", { name: "Próxima página" }).click();
      await expectEqual(() => readCheck(pageBox), "false");
      await findRowBox(state, "PED-1012").click();
      await expectEqual(
        () => readCount(state),
        "2 linhas marcadas, somando todas as páginas",
      );
      await state.getByRole("button", { name: "Página anterior" }).click();
      await expectEqual(() => readCheck(box), "true");
      await expectEqual(
        () => readOutput(demo, "Marcados"),
        ["order-1002", "order-1012"],
      );
      await expectEqual(() => readOutput(demo, "Linha aberta"), "");
    },
  },
  {
    name: "ordenar não troca quem está marcado",
    run: async ({ demo }) => {
      const state = findState(demo, MAIN);
      await findRowBox(state, "PED-1001").click();
      await state.getByRole("button", { name: "Pedido" }).click();
      await state.getByRole("button", { name: "Pedido" }).click();
      await expectEqual(
        () =>
          state.locator("tbody tr").first().locator("td").nth(1).textContent(),
        "PED-1135",
      );
      await expectEqual(() => readSelectedRows(state), 0);
      await expectEqual(() => readOutput(demo, "Marcados"), ["order-1001"]);
    },
  },
  {
    name: "todos é a página: diz quantas, pula a que não pode e desmarca só elas",
    width: 375,
    run: async ({ demo }) => {
      const state = findState(demo, MAIN);
      const pageBox = findPageBox(state);
      const blocked = state.getByRole("checkbox", {
        name: "pedido PED-1004: não pode marcar",
      });
      await expectEqual(() => blocked.isDisabled(), true);
      await expectEqual(
        () => pageBox.getAttribute("aria-label"),
        "Marcar as 9 linhas desta página",
      );
      await pageBox.click();
      await expectEqual(() => readMarked(demo), 9);
      await expectEqual(() => readCheck(pageBox), "true");
      await expectEqual(() => readCheck(blocked), "false");
      await state.getByRole("button", { name: "Próxima página" }).click();
      await expectEqual(() => readCheck(pageBox), "false");
      await pageBox.click();
      await expectEqual(() => readCheck(pageBox), "true");
      const marked = await readMarked(demo);
      if (marked <= 9 || marked >= 135) {
        throw new Error(`"todos" marcou ${marked} linhas.`);
      }
      await pageBox.click();
      await expectEqual(() => readMarked(demo), 9);
    },
  },
  {
    name: "página que chega da API depois não herda o cabeçalho marcado",
    run: async ({ demo }) => {
      const state = findState(demo, SERVER);
      const pageBox = findPageBox(state);
      await findRowBox(state, "PED-1001").waitFor();
      await pageBox.click();
      await expectEqual(() => readCheck(pageBox), "true");
      await expectEqual(() => readOutput(demo, "Marcados na API"), 10);
      await state.getByRole("button", { name: "Próxima página" }).click();
      await findRowBox(state, "PED-1011").waitFor();
      await expectEqual(() => readCheck(pageBox), "false");
      await expectEqual(() => readSelectedRows(state), 0);
      await pageBox.click();
      await expectEqual(() => readOutput(demo, "Marcados na API"), 20);
      await expectEqual(() => readCheck(pageBox), "true");
    },
  },
  {
    name: "a ação limpa a seleção só quando dá certo, e o foco fica no botão",
    run: async ({ demo }) => {
      const state = findState(demo, MAIN);
      const send = state.getByRole("button", { name: "Enviar recibo" });
      await expectEqual(() => send.getAttribute("aria-disabled"), "true");
      await findRowBox(state, "PED-1001").click();
      await findRowBox(state, "PED-1002").click();

      const fail = state.getByRole("button", { name: /^(Aguarde )?Falhar$/ });
      await fail.press("Enter");
      await expectEqual(() => fail.getAttribute("aria-disabled"), "true");
      await expectEqual(
        () => state.getByRole("alert").allTextContents(),
        ["Não foi possível concluir. As linhas continuam marcadas."],
      );
      await expectEqual(() => readMarked(demo), 2);
      await expectEqual(() => isFocused(fail), true);

      await state
        .getByRole("button", { name: "Falhar só na primeira" })
        .press("Enter");
      await expectEqual(
        () => state.getByRole("alert").allTextContents(),
        ["1 linha não foi concluída e continua marcada."],
      );
      await expectEqual(() => readOutput(demo, "Marcados"), ["order-1001"]);

      await send.press("Enter");
      // Marcada enquanto a ação roda: não foi enviada, e não pode sumir.
      await findRowBox(state, "PED-1003").click();
      await send.focus();
      await expectEqual(() => readOutput(demo, "Marcados"), ["order-1003"]);
      await expectEqual(() => state.getByRole("alert").count(), 0);
      await state
        .getByRole("button", { name: "Limpar seleção" })
        .press("Enter");
      await expectEqual(() => readCount(state), "Nenhuma linha marcada");
    },
  },
  {
    name: "resposta null é sucesso, e não falha",
    run: async ({ demo }) => {
      const state = findState(demo, ANSWERS);
      await findPageBox(state).click();
      await expectEqual(
        async () => (await readOutput(demo, ANSWERS_OUTPUT)).length,
        3,
      );
      await state
        .getByRole("button", { name: "Responder null" })
        .press("Enter");
      await expectEqual(() => readOutput(demo, ANSWERS_OUTPUT), []);
      await expectEqual(() => state.getByRole("alert").count(), 0);
    },
  },
  {
    name: "redirect() para a mesma tela não trava a barra",
    expectedErrors: /NEXT_REDIRECT/,
    run: async ({ demo }) => {
      const state = findState(demo, ANSWERS);
      await findRowBox(state, "PED-1002").click();
      const redirect = state.getByRole("button", { name: "Redirecionar" });
      await redirect.press("Enter");
      await expectEqual(() => redirect.getAttribute("aria-disabled"), "true");
      await expectEqual(() => redirect.getAttribute("aria-disabled"), "false");
      await expectEqual(() => state.getByRole("alert").count(), 0);
      await expectEqual(() => readOutput(demo, ANSWERS_OUTPUT), ["order-1002"]);
      await state
        .getByRole("button", { name: "Limpar seleção" })
        .press("Enter");
      await expectEqual(() => readOutput(demo, ANSWERS_OUTPUT), []);
    },
  },
  {
    name: "linha marcada que perde a permissão ainda pode ser desmarcada, e não marcada de novo",
    run: async ({ page, demo }) => {
      const state = findState(demo, ANSWERS);
      const row = state.locator("tbody tr").first();
      const box = row.getByRole("checkbox");
      await box.click();
      await state
        .getByRole("button", { name: "Tirar a permissão da primeira" })
        .click();
      await expectEqual(() => readOutput(demo, ANSWERS_OUTPUT), ["order-1001"]);
      await box.focus();
      await page.keyboard.press("Space");
      await expectEqual(() => readOutput(demo, ANSWERS_OUTPUT), []);
      await expectEqual(() => isFocused(box), true);
      await page.keyboard.press("Space");
      await expectEqual(
        () => box.getAttribute("aria-label"),
        "pedido PED-1001: não pode marcar",
      );
      await expectEqual(() => readOutput(demo, ANSWERS_OUTPUT), []);
    },
  },
  {
    name: "desistir na confirmação mantém a seleção, e confirmar limpa",
    run: async ({ page, demo }) => {
      const state = findState(demo, MAIN);
      await findRowBox(state, "PED-1001").click();
      await findRowBox(state, "PED-1002").click();
      const remove = state.getByRole("button", { name: "Excluir" });
      await remove.press("Enter");
      const dialog = page.getByRole("alertdialog");
      await expectEqual(
        () => dialog.getByRole("heading").textContent(),
        "Excluir 2 pedidos?",
      );
      await page.keyboard.press("Escape");
      await expectEqual(() => dialog.count(), 0);
      await expectEqual(() => readMarked(demo), 2);
      await expectEqual(() => state.getByRole("alert").count(), 0);
      await remove.press("Enter");
      await dialog.getByRole("button", { name: "Excluir" }).click();
      await expectEqual(() => readMarked(demo), 0);
      await expectEqual(() => dialog.count(), 0);
      await expectEqual(() => isFocused(remove), true);
    },
  },
];
