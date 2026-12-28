import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import {
  expectEqual,
  findState,
  isFocused,
  readOutput,
} from "../../scripts/e2e.util.ts";

const FORM_STATE =
  "Interativo: envie vazio para ver o erro. Nada sai do navegador.";
const CURRENT_STATE = "Com imagem que já está no servidor";
const PDF = {
  name: "recibo.pdf",
  mimeType: "application/pdf",
  buffer: Buffer.from("recibo"),
};
const PNG = {
  name: "foto.png",
  mimeType: "image/png",
  // Um pixel.
  buffer: Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64",
  ),
};
const PDF_VALUE = { name: "recibo.pdf", type: "application/pdf", size: 6 };

export const scenarios: IE2eScenario[] = [
  {
    name: "escolher de novo o mesmo arquivo depois de remover funciona",
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      const choose = form.getByRole("button", { name: /^Comprovante/ });
      const pick = async () => {
        const chooser = page.waitForEvent("filechooser");
        await choose.click();
        await (await chooser).setFiles(PDF);
      };
      await pick();
      await expectEqual(() => readOutput(demo), {
        receipt: [PDF_VALUE],
        photos: [],
      });
      // O Playwright dispara change até para o mesmo arquivo. O navegador só dispara com o input vazio.
      await expectEqual(
        () => form.locator('input[type="file"]').first().inputValue(),
        "",
      );
      await form.getByRole("button", { name: "Remover recibo.pdf" }).click();
      await expectEqual(() => readOutput(demo), { receipt: [], photos: [] });
      await expectEqual(() => isFocused(choose), true);
      await pick();
      await expectEqual(() => readOutput(demo), {
        receipt: [PDF_VALUE],
        photos: [],
      });
    },
  },
  {
    name: "arrastar e soltar passa pelo schema, que diz o arquivo com erro",
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      const zone = form.locator("[data-dragging]");
      const dataTransfer = await page.evaluateHandle(() => {
        const transfer = new DataTransfer();
        transfer.items.add(new File(["a"], "a.txt", { type: "text/plain" }));
        transfer.items.add(
          new File([new Uint8Array(1024 * 1024 + 1)], "b.png", {
            type: "image/png",
          }),
        );
        return transfer;
      });
      const photos = zone.nth(1);
      await photos.dispatchEvent("dragover", { dataTransfer });
      await expectEqual(() => photos.getAttribute("data-dragging"), "true");
      await photos.dispatchEvent("drop", { dataTransfer });
      await expectEqual(() => photos.getAttribute("data-dragging"), "false");
      await zone.first().dispatchEvent("drop", { dataTransfer });
      await expectEqual(() => form.getByRole("listitem").count(), 3);
      await form.getByRole("button", { name: "Enviar" }).click();
      await expectEqual(
        () => form.getByRole("alert").allTextContents(),
        ["a.txt: Envie PDF ou PNG", "b.png: Envie até 1 MB"],
      );
    },
  },
  {
    name: "libera a URL da prévia ao trocar e ao desmontar",
    run: async ({ page, demo }) => {
      await page.evaluate(() => {
        const open = new Set<string>();
        const create = URL.createObjectURL.bind(URL);
        const revoke = URL.revokeObjectURL.bind(URL);
        URL.createObjectURL = (source) => {
          const url = create(source);
          open.add(url);
          document.body.dataset.openUrls = String(open.size);
          return url;
        };
        URL.revokeObjectURL = (url) => {
          revoke(url);
          open.delete(url);
          document.body.dataset.openUrls = String(open.size);
        };
      });
      const readOpenUrls = () =>
        page.locator("body").getAttribute("data-open-urls");
      const state = findState(demo, CURRENT_STATE);
      const input = state.locator('input[type="file"]');
      await input.setInputFiles(PNG);
      const preview = state.getByRole("listitem").locator("img");
      await expectEqual(
        () =>
          preview.evaluate(
            (image) => image instanceof HTMLImageElement && image.naturalWidth,
          ),
        1,
      );
      await expectEqual(readOpenUrls, "1");
      await input.setInputFiles({ ...PNG, name: "outra.png" });
      await expectEqual(
        () => state.getByText("outra.png").first().isVisible(),
        true,
      );
      await expectEqual(readOpenUrls, "1");
      await state.getByRole("button", { name: "Remover outra.png" }).click();
      await expectEqual(readOpenUrls, "0");
    },
  },
  {
    name: "a imagem do servidor aparece sem entrar no valor",
    run: async ({ demo }) => {
      const state = findState(demo, CURRENT_STATE);
      const current = state.getByText("Imagem atual");
      const readAvatar = async () =>
        (await readOutput(demo, "Valores dos estados")).avatar;
      await expectEqual(() => current.isVisible(), true);
      await expectEqual(readAvatar, []);
      await state.locator('input[type="file"]').setInputFiles(PNG);
      await expectEqual(() => current.count(), 0);
      await state.getByRole("button", { name: "Remover foto.png" }).click();
      await expectEqual(() => current.isVisible(), true);
      await expectEqual(readAvatar, []);
    },
  },
  {
    name: "vários arquivos somam, sem repetir, e o foco vai ao vizinho",
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      const input = form.locator('input[type="file"]').nth(1);
      await input.setInputFiles([PNG, { ...PNG, name: "duas.png" }]);
      await input.setInputFiles({ ...PNG, name: "tres.png" });
      await expectEqual(() => form.getByRole("listitem").count(), 3);
      await form.getByRole("button", { name: "Remover foto.png" }).click();
      const second = form.getByRole("button", { name: "Remover duas.png" });
      await expectEqual(() => isFocused(second), true);
      await page.keyboard.press("Enter");
      await expectEqual(() => form.getByRole("listitem").count(), 1);
    },
  },
  {
    name: "envio com erro leva o foco ao campo, e o certo envia",
    width: 375,
    run: async ({ demo }) => {
      const form = findState(demo, FORM_STATE);
      const choose = form.getByRole("button", { name: /^Comprovante/ });
      const submit = form.getByRole("button", { name: "Enviar" });
      await submit.click();
      await expectEqual(() => isFocused(choose), true);
      await expectEqual(
        () => form.getByRole("alert").allTextContents(),
        ["Envie o comprovante"],
      );
      await form.locator('input[type="file"]').first().setInputFiles(PDF);
      await expectEqual(() => form.getByRole("alert").count(), 0);
      await submit.click();
      await expectEqual(() => readOutput(demo, "Enviado"), {
        receipt: [PDF_VALUE],
        photos: [],
      });
    },
  },
  {
    name: "desabilitado recusa arquivo solto sem abrir o arquivo na página",
    run: async ({ page, demo }) => {
      const state = findState(demo, "Desabilitado");
      const zone = state.locator("[data-dragging]");
      const isPrevented = await zone.evaluate((element) => {
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(new File(["a"], "a.txt"));
        const event = new DragEvent("drop", {
          bubbles: true,
          cancelable: true,
          dataTransfer,
        });
        return !element.dispatchEvent(event);
      });
      await expectEqual(async () => isPrevented, true);
      await expectEqual(() => state.getByRole("listitem").count(), 0);
      await expectEqual(
        async () => page.url().includes("form-file-field"),
        true,
      );
    },
  },
  {
    name: "reset e setValue aparecem na tela",
    run: async ({ demo }) => {
      const form = findState(demo, FORM_STATE);
      await form.getByRole("button", { name: "Preencher" }).click();
      await expectEqual(
        () => form.getByRole("button", { name: "Remover exemplo.pdf" }).count(),
        1,
      );
      await form.getByRole("button", { name: "Limpar" }).click();
      await expectEqual(() => form.getByRole("listitem").count(), 0);
    },
  },
  {
    name: "com tudo aberto em 375 px, sem rolagem lateral nem id repetido",
    width: 375,
    run: async ({ page, demo }) => {
      const form = findState(demo, FORM_STATE);
      const name = `${"nome-muito-comprido-".repeat(6)}.txt`;
      await form
        .locator('input[type="file"]')
        .first()
        .setInputFiles({ ...PDF, name, mimeType: "text/plain" });
      await form.getByRole("button", { name: "Enviar" }).click();
      await expectEqual(() => form.getByRole("alert").count(), 1);
      await checkView({ page, demo });
    },
  },
  {
    name: "remover o arquivo com erro não passa o erro ao seguinte",
    run: async ({ demo }) => {
      const state = findState(demo, "Com erro em um dos arquivos");
      await expectEqual(
        () => state.getByRole("alert").allTextContents(),
        ["ata.pdf: Envie até 1 MB"],
      );
      await state.getByRole("button", { name: "Remover ata.pdf" }).click();
      await expectEqual(() => state.getByRole("listitem").count(), 1);
      await expectEqual(() => state.getByRole("alert").count(), 0);
    },
  },
];
