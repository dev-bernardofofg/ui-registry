import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import {
  expectEqual,
  findState,
  isFocused,
  readOutput,
} from "../../scripts/e2e.util.ts";

const INTERACTIVE = "Interativo: 135 registros";

export const scenarios: IE2eScenario[] = [
  {
    name: "trocar o tamanho volta à página 1",
    width: 375,
    run: async ({ page, demo }) => {
      const state = findState(demo, INTERACTIVE);
      const status = state.getByRole("status");
      await expectEqual(() => status.textContent(), "Mostrando 21 a 40 de 135");
      await state.getByRole("button", { name: "Próxima página" }).click();
      await expectEqual(() => status.textContent(), "Mostrando 41 a 60 de 135");
      const pageSize = state.getByRole("combobox", {
        name: "Linhas por página",
      });
      await pageSize.press("Enter");
      const selected = page.getByRole("option", { name: "20", exact: true });
      await expectEqual(() => isFocused(selected), true);
      await checkView({ page, demo });
      await page.getByRole("option", { name: "50", exact: true }).click();
      await expectEqual(() => readOutput(demo), { page: 1, pageSize: 50 });
      await expectEqual(() => status.textContent(), "Mostrando 1 a 50 de 135");
    },
  },
  {
    name: "a página não passa do fim, e o botão não perde o foco lá",
    run: async ({ page, demo }) => {
      const state = findState(demo, INTERACTIVE);
      const next = state.getByRole("button", { name: "Próxima página" });
      await next.focus();
      for (let count = 0; count < 8; count++)
        await page.keyboard.press("Enter");
      await expectEqual(() => readOutput(demo), { page: 7, pageSize: 20 });
      await expectEqual(() => next.getAttribute("aria-disabled"), "true");
      await expectEqual(() => isFocused(next), true);
      await state.getByRole("button", { name: "Primeira página" }).click();
      await expectEqual(() => readOutput(demo), { page: 1, pageSize: 20 });
      await state.getByRole("button", { name: "Última página" }).click();
      await expectEqual(
        () => state.getByRole("status").textContent(),
        "Mostrando 121 a 135 de 135",
      );
    },
  },
  {
    name: "página acima do total é corrigida, e quem guarda o estado fica sabendo",
    run: async ({ demo }) => {
      const state = findState(
        demo,
        "Link antigo: abriu na página 99, com 15 por página",
      );
      await expectEqual(() => readOutput(demo, "Link antigo"), {
        page: 9,
        pageSize: 15,
      });
      await expectEqual(
        () => state.getByRole("status").textContent(),
        "Mostrando 121 a 135 de 135",
      );
      await expectEqual(() => state.getByRole("combobox").textContent(), "15");
    },
  },
  {
    name: "tamanho que não é número vira o padrão, e quem guarda o estado fica sabendo",
    run: async ({ demo }) => {
      const state = findState(demo, "Link com tamanho que não é número");
      await expectEqual(
        () => state.getByRole("status").textContent(),
        "Mostrando 1 a 10 de 135",
      );
      await expectEqual(() => state.getByRole("combobox").textContent(), "10");
      await expectEqual(() => readOutput(demo, "Tamanho inválido"), {
        page: 1,
        pageSize: 10,
      });
    },
  },
  {
    name: "enquanto carrega, o total antigo não corrige a página pedida",
    run: async ({ demo }) => {
      const state = findState(
        demo,
        "Carregando a página 9, com o total da busca anterior",
      );
      await expectEqual(
        () => state.getByRole("status").textContent(),
        "Carregando página 9",
      );
      await state.getByRole("button", { name: "Página anterior" }).click();
      await expectEqual(() => readOutput(demo, "Carregando"), {
        page: 8,
        pageSize: 10,
      });
    },
  },
  {
    name: "sem resultado: texto próprio, página 1 e botões sem efeito",
    run: async ({ demo }) => {
      const state = findState(demo, "Sem resultado");
      await expectEqual(
        () => state.getByRole("status").textContent(),
        "Nenhum resultado",
      );
      await expectEqual(() => readOutput(demo, "Sem resultado"), {
        page: 1,
        pageSize: 20,
      });
      await state
        .getByRole("button", { name: "Próxima página" })
        .press("Enter");
      await expectEqual(() => readOutput(demo, "Sem resultado"), {
        page: 1,
        pageSize: 20,
      });
    },
  },
];
