import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import {
  expectEqual,
  findState,
  isFocused,
  pasteText,
  readOutput,
} from "../../scripts/e2e.util.ts";

// Com o campo em foco, o input-otp reserva 40 px à direita para o ícone do
// gerenciador de senhas e só refaz a conta de 1 em 1 segundo. Por isso estes
// cenários abrem em 375 px, em vez de estreitar a tela no meio.
const PHONE = 375;

export const scenarios: IE2eScenario[] = [
  {
    name: "completar envia uma vez, mesmo com Enter e tecla a mais",
    width: PHONE,
    run: async ({ page, demo }) => {
      const code = demo.getByLabel("Código de verificação");
      await code.pressSequentially("012345");
      await page.keyboard.press("Enter");
      await page.keyboard.press("Backspace");
      await page.keyboard.type("9");
      await page.keyboard.press("Enter");
      // O zero à esquerda fica, porque o valor é texto.
      await expectEqual(() => readOutput(demo, "Envios"), ["012345"]);
      await expectEqual(() => readOutput(demo), { code: "012345" });
      await expectEqual(() => isFocused(code), true);
      await expectEqual(() => code.isEditable(), true);
      await expectEqual(() => readOutput(demo, "Envios"), ["012345"]);
      // Terminado o envio, dá para corrigir e enviar de novo.
      await page.keyboard.press("Backspace");
      await page.keyboard.type("6");
      await expectEqual(() => readOutput(demo, "Envios"), ["012345", "012346"]);
    },
  },
  {
    name: "cola código com espaço e texto em volta",
    width: PHONE,
    run: async ({ demo }) => {
      const code = demo.getByLabel("Código de verificação");
      await pasteText(code, "Seu código: 123 456");
      await expectEqual(() => code.inputValue(), "123456");
      await expectEqual(() => readOutput(demo, "Envios"), ["123456"]);
    },
  },
  {
    name: "colar durante o envio não muda o código",
    width: PHONE,
    run: async ({ demo }) => {
      const code = demo.getByLabel("Código de verificação");
      await pasteText(code, "111111");
      await pasteText(code, "222222");
      await expectEqual(() => code.isEditable(), true);
      await expectEqual(() => code.inputValue(), "111111");
      await expectEqual(() => readOutput(demo, "Envios"), ["111111"]);
    },
  },
  {
    name: "setValue e reset aparecem na tela e não enviam",
    run: async ({ demo }) => {
      const code = demo.getByLabel("Código de verificação");
      await demo.getByRole("button", { name: "Preencher" }).click();
      await expectEqual(() => code.inputValue(), "012345");
      await expectEqual(() => readOutput(demo), { code: "012345" });
      await demo.getByRole("button", { name: "Limpar" }).click();
      await expectEqual(() => code.inputValue(), "");
      await expectEqual(() => readOutput(demo, "Envios"), []);
    },
  },
  {
    name: "recusa letra e pede o código do SMS ao teclado",
    width: PHONE,
    run: async ({ demo }) => {
      const code = demo.getByLabel("Código de verificação");
      await code.pressSequentially("1a2");
      await expectEqual(() => code.inputValue(), "12");
      await expectEqual(
        () => code.getAttribute("autocomplete"),
        "one-time-code",
      );
      await expectEqual(() => code.getAttribute("inputmode"), "numeric");
    },
  },
  {
    name: "envio com erro leva o foco ao campo e anuncia a mensagem",
    width: PHONE,
    run: async ({ demo }) => {
      const code = demo.getByLabel("Código de verificação");
      await demo.getByRole("button", { name: "Enviar" }).click();
      await expectEqual(() => isFocused(code), true);
      await expectEqual(() => code.getAttribute("aria-invalid"), "true");
      await expectEqual(
        () => demo.getByRole("alert").filter({ hasText: "6 números" }).count(),
        1,
      );
      await expectEqual(
        () => findState(demo, "Vazio").getByRole("alert").count(),
        0,
      );
    },
  },
  {
    name: "com tudo aberto em 375 px, sem rolagem lateral nem id repetido",
    width: PHONE,
    run: async ({ page, demo }) => {
      await demo.getByRole("button", { name: "Enviar" }).click();
      await expectEqual(() => demo.getByRole("alert").count(), 2);
      await checkView({ page, demo });
    },
  },
  {
    name: "código novo sobre o recusado troca inteiro e envia",
    width: PHONE,
    run: async ({ page, demo }) => {
      const code = demo.getByLabel("Código de verificação");
      await pasteText(code, "111111");
      await expectEqual(() => readOutput(demo, "Envios"), ["111111"]);
      await expectEqual(() => code.isEditable(), true);
      await pasteText(code, "987654");
      await expectEqual(() => code.inputValue(), "987654");
      await expectEqual(() => readOutput(demo, "Envios"), ["111111", "987654"]);
      await expectEqual(() => code.isEditable(), true);
      // Como o preenchimento automático: o valor inteiro chega de uma vez.
      await code.fill("222222");
      await expectEqual(
        () => readOutput(demo, "Envios"),
        ["111111", "987654", "222222"],
      );
      await expectEqual(() => code.isEditable(), true);
      // Trocar um número no meio é correção: enviar aí gastaria uma tentativa.
      await code.focus();
      // O input-otp seleciona o número depois da seta: tecla antes disso não entra, porque o código está cheio.
      for (const selected of ["4-5", "3-4"]) {
        await page.keyboard.press("ArrowLeft");
        await expectEqual(
          () =>
            code.evaluate((input: HTMLInputElement) =>
              [input.selectionStart, input.selectionEnd].join("-"),
            ),
          selected,
        );
      }
      await page.keyboard.type("7");
      await expectEqual(
        async () => (await code.inputValue()).includes("7"),
        true,
      );
      await expectEqual(() => code.isEditable(), true);
      await expectEqual(
        () => readOutput(demo, "Envios"),
        ["111111", "987654", "222222"],
      );
    },
  },
  {
    name: "colar o código inteiro substitui o que já foi digitado",
    width: PHONE,
    run: async ({ demo }) => {
      const code = demo.getByLabel("Código de verificação");
      await code.pressSequentially("12");
      await pasteText(code, "Código 987654, vale 10 minutos");
      await expectEqual(() => code.inputValue(), "987654");
      await expectEqual(() => readOutput(demo, "Envios"), ["987654"]);
    },
  },
];
