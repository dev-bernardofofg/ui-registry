import type { Locator } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, isFocused, readOutput } from "../../scripts/e2e.util.ts";

const findSummary = (demo: Locator) =>
  demo.getByRole("group", { name: "Confira os campos abaixo" });

const readLines = (demo: Locator) =>
  findSummary(demo).getByRole("listitem").allTextContents();

const submit = (demo: Locator) =>
  demo.getByRole("button", { name: "Criar evento" }).click();

export const scenarios: IE2eScenario[] = [
  {
    name: "depois do envio, o resumo recebe o foco com os erros na ordem da tela",
    width: 375,
    run: async ({ demo }) => {
      await expectEqual(() => findSummary(demo).count(), 0);
      // O e-mail monta por último e fica no alto da tela.
      await demo.getByRole("button", { name: "Mostrar e-mail" }).click();
      await submit(demo);
      await expectEqual(
        () => readLines(demo),
        [
          "Título: Informe o título",
          "E-mail: E-mail inválido",
          "Categoria: Escolha a categoria",
          "Nome do convidado 2: Informe o nome",
          "Termos: Aceite os termos",
        ],
      );
      await expectEqual(() => isFocused(findSummary(demo)), true);
    },
  },
  {
    name: "clique e Enter levam ao campo, também em combobox, lista e checkbox",
    run: async ({ page, demo }) => {
      await submit(demo);
      const summary = findSummary(demo);
      const fields: [string, Locator][] = [
        ["Título", demo.getByLabel("Título")],
        ["Categoria", demo.getByRole("combobox", { name: "Categoria" })],
        ["Nome do convidado 2", demo.getByLabel("Nome do convidado 2")],
        ["Termos", demo.getByRole("checkbox")],
      ];
      for (const [label, field] of fields) {
        await summary.getByRole("button", { name: `${label}:` }).click();
        await expectEqual(() => isFocused(field), true);
      }
      await summary.getByRole("button", { name: "Título:" }).focus();
      await page.keyboard.press("Enter");
      await expectEqual(() => isFocused(demo.getByLabel("Título")), true);
    },
  },
  {
    name: "corrigir tira a linha sem puxar o foco, e novo envio foca de novo",
    run: async ({ demo }) => {
      await submit(demo);
      await expectEqual(() => isFocused(findSummary(demo)), true);
      const title = demo.getByLabel("Título");
      await title.pressSequentially("Feira");
      await expectEqual(() => title.inputValue(), "Feira");
      await expectEqual(() => isFocused(title), true);
      await expectEqual(
        async () => (await readLines(demo)).join().includes("Título"),
        false,
      );
      await title.press("Enter");
      await expectEqual(() => isFocused(findSummary(demo)), true);
    },
  },
  {
    name: "erro sem campo aparece como texto, com foco: refine sem path e raiz",
    run: async ({ demo }) => {
      await demo.getByRole("button", { name: "Mostrar e-mail" }).click();
      await demo.getByLabel("Título").fill("Feira");
      await demo.getByLabel("E-mail").fill("ana@example.com");
      const category = demo.getByRole("combobox", { name: "Categoria" });
      await category.click();
      const page = demo.page();
      await page.getByRole("option", { name: "Oficina" }).click();
      await demo.getByLabel("Nome do convidado 2").fill("Bruno Exemplo");
      await demo.getByRole("checkbox").click();
      await submit(demo);
      await expectEqual(
        () => readLines(demo),
        ["O evento termina antes de começar"],
      );
      await expectEqual(() => isFocused(findSummary(demo)), true);
      await expectEqual(() => findSummary(demo).getByRole("button").count(), 0);
      await demo.getByRole("textbox", { name: "Fim" }).fill("20/03/2027");
      await submit(demo);
      await expectEqual(
        () => readLines(demo),
        ["O servidor recusou o evento. Tente de novo."],
      );
      await expectEqual(() => isFocused(findSummary(demo)), true);
      await submit(demo);
      await expectEqual(() => readOutput(demo, "Envios"), 2);
      await expectEqual(() => findSummary(demo).count(), 0);
    },
  },
];
