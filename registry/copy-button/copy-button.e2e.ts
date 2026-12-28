import type { Page } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import {
  expectEqual,
  findState,
  isFocused,
  readOutput,
} from "../../scripts/e2e.util.ts";

// Área de transferência falsa: a de verdade é a da pessoa que roda o teste.
const fakeClipboard = (page: Page) =>
  page.evaluate(() => {
    document.body.dataset.copied = "";
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          document.body.dataset.copied += `${text};`;
        },
      },
    });
  });

const readCopied = (page: Page) =>
  page.evaluate(() => document.body.dataset.copied);

export const scenarios: IE2eScenario[] = [
  {
    name: "copia, anuncia e volta ao normal",
    run: async ({ page, demo }) => {
      await fakeClipboard(page);
      const state = findState(demo, "Com texto");
      const status = state.getByRole("status");
      await expectEqual(() => status.textContent(), "");
      await state.getByRole("button").click();
      await expectEqual(() => status.textContent(), "Copiado");
      await expectEqual(() => readCopied(page), "BR123456789XX;");
      await expectEqual(() => status.textContent(), "");
    },
  },
  {
    name: "sem clipboard, como em http, mostra o aviso e ele fica",
    width: 375,
    run: async ({ page, demo }) => {
      await page.evaluate(() =>
        Object.defineProperty(navigator, "clipboard", { value: undefined }),
      );
      const state = findState(demo, "Com texto");
      await state.getByRole("button").click();
      const message = state.getByText("Não foi possível copiar");
      await expectEqual(() => message.isVisible(), true);
      await expectEqual(
        () => state.getByRole("status").textContent(),
        "Não foi possível copiar",
      );
      const icon = findState(demo, "Só ícone, com mensagem própria");
      await icon.getByRole("button", { name: "Copiar rastreio" }).click();
      await expectEqual(
        () => icon.getByText("Selecione o código e copie").isVisible(),
        true,
      );
      await demo.getByRole("button", { name: "Copiar PED-1048" }).click();
      await checkView({ page, demo });
    },
  },
  {
    name: "permissão negada mostra o aviso, e nova tentativa limpa",
    run: async ({ page, demo }) => {
      await page.evaluate(() =>
        Object.defineProperty(navigator, "clipboard", {
          configurable: true,
          value: {
            writeText: () => Promise.reject(new DOMException("NotAllowed")),
          },
        }),
      );
      const state = findState(demo, "Com texto");
      const status = state.getByRole("status");
      await state.getByRole("button").click();
      await expectEqual(() => status.textContent(), "Não foi possível copiar");
      await fakeClipboard(page);
      await state.getByRole("button").click();
      await expectEqual(() => status.textContent(), "Copiado");
    },
  },
  {
    name: "clique e teclado não chegam à linha, e a linha continua clicável",
    run: async ({ page, demo }) => {
      await fakeClipboard(page);
      const copy = demo.getByRole("button", { name: "Copiar PED-1048" });
      await copy.click();
      await copy.press("Enter");
      await copy.press("Space");
      const copied = "PED-1048;".repeat(3);
      await expectEqual(() => readCopied(page), copied);
      await expectEqual(() => isFocused(copy), true);
      await expectEqual(() => readOutput(demo, "Linhas abertas"), []);
      await demo.getByRole("cell", { name: "PED-1049", exact: true }).click();
      await expectEqual(() => readOutput(demo, "Linhas abertas"), ["PED-1049"]);
    },
  },
  {
    name: "copiar dentro de um link não abre o link",
    run: async ({ page, demo }) => {
      await fakeClipboard(page);
      const address = page.url();
      const state = findState(demo, "Dentro de um cartão que é link");
      const copy = state.getByRole("button");
      await copy.click();
      await expectEqual(() => readCopied(page), "BR123456789XX;");
      await copy.press("Enter");
      await expectEqual(() => readCopied(page), "BR123456789XX;BR123456789XX;");
      await expectEqual(async () => page.url(), address);
    },
  },
  {
    name: "valor novo não herda o copiado nem o erro do anterior",
    run: async ({ page, demo }) => {
      const state = findState(demo, "Valor que muda depois de copiar");
      const status = state.getByRole("status");
      await page.evaluate(() =>
        Object.defineProperty(navigator, "clipboard", { value: undefined }),
      );
      await state.getByRole("button", { name: "Copiar atual" }).click();
      await expectEqual(() => status.textContent(), "Não foi possível copiar");
      await state.getByRole("button", { name: "Próximo pedido" }).click();
      await expectEqual(() => status.textContent(), "");
    },
  },
  {
    name: "temporizador é limpo ao sair da tela",
    run: async ({ page, demo }) => {
      await fakeClipboard(page);
      await page.evaluate(() => {
        const pending = new Set<number>();
        const { setTimeout: start, clearTimeout: stop } = window;
        const track = (callback: () => void, delay?: number) => {
          const id = Number(start(callback, delay));
          if (delay === 2000) pending.add(id);
          document.body.dataset.pending = String(pending.size);
          return id;
        };
        const untrack = (id?: number) => {
          stop(id);
          if (id !== undefined) pending.delete(id);
          document.body.dataset.pending = String(pending.size);
        };
        Object.assign(window, { setTimeout: track, clearTimeout: untrack });
      });
      const readPending = () =>
        page.evaluate(() => document.body.dataset.pending);
      await demo.getByRole("button", { name: "Copiar aviso" }).click();
      await expectEqual(readPending, "1");
      await demo.getByRole("button", { name: "Tirar da tela" }).click();
      await expectEqual(readPending, "0");
    },
  },
];
