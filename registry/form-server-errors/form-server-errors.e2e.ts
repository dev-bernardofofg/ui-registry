import type { Locator } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, isFocused, readOutput } from "../../scripts/e2e.util.ts";

const save = (demo: Locator, name: string) =>
  demo.getByRole("button", { name: `Salvar com ${name}` }).click();

const readErrors = (demo: Locator) => demo.getByRole("alert").allTextContents();

export const scenarios: IE2eScenario[] = [
  {
    name: "erro vai para os campos, com o foco no primeiro da tela",
    width: 375,
    run: async ({ demo }) => {
      await save(demo, "erro nos campos");
      await expectEqual(
        () => readErrors(demo),
        ["E-mail já cadastrado", "Produto fora de linha"],
      );
      await expectEqual(() => isFocused(demo.getByLabel("E-mail")), true);
      await expectEqual(
        () => demo.getByLabel("Produto 2").getAttribute("aria-invalid"),
        "true",
      );
      await expectEqual(
        () => readOutput(demo, "Campos marcados"),
        ["email", "items.1.product"],
      );
    },
  },
  {
    name: "campo que a tela não tem aparece na mensagem geral",
    run: async ({ demo }) => {
      await save(demo, "campo que a tela não tem");
      await expectEqual(
        () => readErrors(demo),
        [
          "Produto fora de linha",
          "Confira os dados. CEP fora da área de entrega.",
        ],
      );
      await expectEqual(() => isFocused(demo.getByLabel("Produto 1")), true);
    },
  },
  {
    name: "editar o campo tira o erro dele, e o do outro fica",
    run: async ({ demo }) => {
      await save(demo, "erro nos campos");
      const email = demo.getByLabel("E-mail");
      await expectEqual(() => isFocused(email), true);
      await email.press("End");
      await email.pressSequentially(".br");
      await expectEqual(() => readErrors(demo), ["Produto fora de linha"]);
      await demo.getByLabel("Produto 2").fill("Régua");
      await expectEqual(() => readErrors(demo), []);
    },
  },
  {
    name: "erro interno não vai para a tela, e o novo envio limpa o anterior",
    run: async ({ demo }) => {
      await save(demo, "campo que a tela não tem");
      await expectEqual(async () => (await readErrors(demo)).length, 2);
      await save(demo, "erro no código");
      await expectEqual(
        () => readErrors(demo),
        ["Não foi possível salvar o pedido."],
      );
    },
  },
];
