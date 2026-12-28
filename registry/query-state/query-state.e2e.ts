import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import { expectEqual, findState, isFocused } from "../../scripts/e2e.util.ts";

const EMPTY_TEXT = "Nenhum resultado";

export const scenarios: IE2eScenario[] = [
  {
    name: "falha ao atualizar mantém o dado e avisa por cima",
    width: 375,
    run: async ({ page, demo }) => {
      const state = findState(
        demo,
        "Dados: atualize para ver a falha por cima",
      );
      const readClients = () => state.getByRole("listitem").allTextContents();
      await expectEqual(readClients, ["Ana Souza", "Bia Lima"]);
      await state.getByRole("button", { name: "Atualizar" }).click();
      await state.getByRole("alert").waitFor();
      await checkView({ page, demo });
      await expectEqual(readClients, ["Ana Souza", "Bia Lima"]);
      await state.getByRole("button", { name: "Tentar de novo" }).click();
      await state.getByRole("alert").waitFor({ state: "detached" });
      await expectEqual(readClients, ["Ana Souza", "Bia Lima"]);
    },
  },
  {
    name: "erro não aparece como vazio, e tentar de novo mantém o foco",
    run: async ({ page, demo }) => {
      const state = findState(demo, "Erro: tente de novo");
      const retry = state.getByRole("button", { name: /^Tenta/ });
      await retry.waitFor();
      await expectEqual(() => state.getByText(EMPTY_TEXT).count(), 0);
      await state.getByText("Falha em error").waitFor();

      await retry.focus();
      await page.keyboard.press("Enter");
      await state.getByRole("button", { name: "Tentando" }).waitFor();
      await expectEqual(() => isFocused(retry), true);
      await expectEqual(() => retry.getAttribute("aria-disabled"), "true");

      await state.getByRole("button", { name: "Tentar de novo" }).waitFor();
      await expectEqual(() => isFocused(retry), true);
      await page.keyboard.press("Enter");
      await state.getByText("Ana Souza").waitFor();
      // O botão sumiu: o foco fica no conteúdo, e não no body.
      await expectEqual(
        () => page.evaluate(() => document.activeElement?.textContent),
        "Ana SouzaBia Lima",
      );
    },
  },
  {
    name: "o erro de um cliente não aparece no outro",
    run: async ({ demo }) => {
      const state = findState(demo, "Dois clientes com erro");
      await state.getByText("Falha do cliente A").waitFor();
      await state.getByRole("button", { name: "Cliente B" }).click();
      await state.getByText("Falha do cliente B").waitFor();
      // A já falhou antes: o texto dele ainda não se sabe, e o de B não serve.
      await state.getByRole("button", { name: "Cliente A" }).click();
      await expectEqual(() => state.getByRole("status").count(), 1);
      await expectEqual(() => state.getByRole("alert").count(), 0);
      await state.getByText("Falha do cliente A").waitFor();
    },
  },
  {
    name: "vazio só depois do sucesso, inclusive com isEmpty próprio",
    width: 375,
    run: async ({ demo }) => {
      const loading = findState(demo, "Carregando");
      await expectEqual(() => loading.getByRole("status").count(), 1);
      await findState(demo, "Vazio").getByText(EMPTY_TEXT).waitFor();
      await demo.getByText("Nenhum cliente com este filtro.").waitFor();
      await expectEqual(() => loading.getByText(EMPTY_TEXT).count(), 0);
      const nothing = findState(demo, "Sem tela de vazio nem de carregando");
      await expectEqual(() => nothing.getByRole("status").count(), 0);
      await expectEqual(() => nothing.getByText(EMPTY_TEXT).count(), 0);
    },
  },
  {
    name: "sem conexão na primeira busca, avisa e continua depois",
    run: async ({ page, demo }) => {
      await demo.getByText("Bia Lima").first().waitFor();
      const state = findState(demo, "Erro: tente de novo");
      await state.getByRole("button", { name: "Tentar de novo" }).waitFor();
      await page.evaluate(() => window.dispatchEvent(new Event("offline")));
      await state.getByRole("button", { name: "Tentar de novo" }).click();
      await state.getByText("Sem conexão").waitFor();
      await page.evaluate(() => window.dispatchEvent(new Event("online")));
      await state.getByText("Sem conexão").waitFor({ state: "detached" });
    },
  },
];
