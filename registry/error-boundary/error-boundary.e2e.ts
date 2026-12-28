import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import {
  expectEqual,
  findState,
  isFocused,
  readOutput,
} from "../../scripts/e2e.util.ts";

const INTERNAL_ERROR = /ECONNREFUSED/;

export const scenarios: IE2eScenario[] = [
  {
    name: "tentar de novo busca de novo, em vez de repetir o erro guardado",
    width: 375,
    // O React sempre escreve no console o erro que o limite segurou.
    expectedErrors: INTERNAL_ERROR,
    run: async ({ page, demo }) => {
      const state = findState(demo, "Consulta que falha duas vezes");
      await state.getByRole("button", { name: "Abrir relatório" }).click();
      const alert = state.getByRole("alert");
      await expectEqual(
        () => alert.textContent(),
        "Algo deu erradoTente de novo. Se continuar, recarregue a página.",
      );
      await expectEqual(() => readOutput(state, "Erros enviados"), 1);
      await checkView({ page, demo });
      const retry = state.getByRole("button", { name: "Tentar de novo" });
      const body = page.locator("body");
      await retry.press("Enter");
      await expectEqual(() => readOutput(state, "Erros enviados"), 2);
      await expectEqual(() => isFocused(body), false);
      // O foco fica logo antes do conteúdo: o próximo Tab entra nele.
      await page.keyboard.press("Tab");
      await expectEqual(() => isFocused(retry), true);
      await page.keyboard.press("Enter");
      await expectEqual(
        () => state.getByText("Relatório carregado").count(),
        1,
      );
      await expectEqual(() => alert.count(), 0);
      await expectEqual(() => isFocused(body), false);
    },
  },
  {
    name: "a mensagem interna não aparece na tela",
    expectedErrors: INTERNAL_ERROR,
    run: async ({ page, demo }) => {
      await demo.getByRole("button", { name: "Ir para a quebrada" }).click();
      await demo.getByRole("alert").waitFor();
      const text = await page.locator("body").innerText();
      await expectEqual(async () => INTERNAL_ERROR.test(text), false);
    },
  },
  {
    name: "erro de controle do Next.js passa adiante e não é enviado",
    expectedErrors: /NEXT_HTTP_ERROR_FALLBACK/,
    run: async ({ demo }) => {
      const state = findState(demo, "notFound() do Next.js passa adiante");
      await state.getByRole("button").click();
      await expectEqual(
        () => state.getByText("Página 404 do projeto").count(),
        1,
      );
      await expectEqual(() => state.getByRole("alert").count(), 0);
      await expectEqual(() => readOutput(demo, "Erros enviados"), 0);
    },
  },
  {
    name: "mudar de tela tira o erro sem clicar em nada",
    expectedErrors: INTERNAL_ERROR,
    run: async ({ demo }) => {
      const state = findState(demo, "Erro na tela, e navegação para outra");
      await state.getByRole("button", { name: "Ir para a quebrada" }).click();
      await state.getByRole("alert").waitFor();
      await state.getByRole("button", { name: "Ir para a ajuda" }).click();
      await expectEqual(() => state.getByText("Página de ajuda").count(), 1);
      await expectEqual(() => state.getByRole("alert").count(), 0);
    },
  },
];
