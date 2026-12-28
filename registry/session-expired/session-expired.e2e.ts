import type { Locator } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, readOutput } from "../../scripts/e2e.util.ts";

const click = (demo: Locator, name: string) =>
  demo.getByRole("button", { name }).click();

const toAnswers = (answer: string) => ({
  "/api/orders": answer,
  "/api/profile": answer,
  "/api/balance": answer,
});

const EXPIRED = { returnTo: "/itens/session-expired", cachedQueries: 0 };

export const scenarios: IE2eScenario[] = [
  {
    name: "três 401 geram uma ação, com o cache limpo, e o login libera a próxima",
    run: async ({ demo }) => {
      await click(demo, "Carregar tudo");
      await expectEqual(
        () => readOutput(demo, "Respostas"),
        toAnswers("carregado"),
      );
      await expectEqual(() => readOutput(demo, "Expirações"), []);

      await click(demo, "Expirar sessão");
      await click(demo, "Carregar tudo");
      await expectEqual(
        () => readOutput(demo, "Respostas"),
        toAnswers("falhou"),
      );
      await expectEqual(
        () => readOutput(demo, "Expirações"),
        [{ id: 1, ...EXPIRED }],
      );

      await click(demo, "Entrar como Bia");
      await click(demo, "Carregar tudo");
      await expectEqual(
        () => readOutput(demo, "Respostas"),
        toAnswers("carregado"),
      );
      await click(demo, "Expirar sessão");
      await click(demo, "Carregar tudo");
      await expectEqual(
        () => readOutput(demo, "Expirações"),
        [
          { id: 1, ...EXPIRED },
          { id: 2, ...EXPIRED },
        ],
      );
    },
  },
  {
    name: "o cabeçalho perde o dado de Ana e, no login, mostra o de Bia",
    run: async ({ page, demo }) => {
      const readHeader = () => readOutput(demo, "Cabeçalho");
      await expectEqual(readHeader, "Ana");
      await click(demo, "Expirar sessão");
      await click(demo, "Carregar tudo");
      await expectEqual(readHeader, "[undefined]");
      await page.waitForTimeout(400);
      await expectEqual(readHeader, "[undefined]");
      await click(demo, "Entrar como Bia");
      await expectEqual(readHeader, "Bia");
    },
  },
  {
    name: "senha errada no login não é sessão expirada",
    width: 375,
    run: async ({ demo }) => {
      await click(demo, "Entrar com senha errada");
      await expectEqual(
        () => readOutput(demo, "Login"),
        "sessão expirada: false",
      );
      await expectEqual(() => readOutput(demo, "Expirações"), []);
    },
  },
];
