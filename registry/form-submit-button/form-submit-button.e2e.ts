import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, isFocused, readOutput } from "../../scripts/e2e.util.ts";

export const scenarios: IE2eScenario[] = [
  {
    name: "clique duplo envia uma vez, e o foco fica no botão",
    run: async ({ demo }) => {
      await demo.getByLabel("Nome").fill("Ana Exemplo");
      const submit = demo.getByRole("button", { name: /^Salv/ }).first();
      await submit.dblclick();
      await expectEqual(() => submit.textContent(), "Salvando...");
      await expectEqual(() => submit.getAttribute("aria-disabled"), "true");
      await expectEqual(() => isFocused(submit), true);
      await submit.press("Enter");
      await submit.press("Space");
      await expectEqual(() => submit.textContent(), "Salvar");
      await expectEqual(() => isFocused(submit), true);
      await expectEqual(() => readOutput(demo, "Envios"), 1);
      // Terminou: a pessoa pode enviar de novo.
      await submit.press("Enter");
      await expectEqual(() => readOutput(demo, "Envios"), 2);
    },
  },
  {
    name: "Enter repetido no campo envia uma vez",
    width: 375,
    run: async ({ page, demo }) => {
      const name = demo.getByLabel("Nome");
      await name.fill("Ana Exemplo");
      // Tecla presa: o navegador repete o keydown.
      for (let press = 0; press < 6; press += 1) {
        await page.keyboard.down("Enter");
      }
      await page.keyboard.up("Enter");
      await expectEqual(() => isFocused(name), true);
      await demo.getByRole("button", { name: "Salvar" }).first().waitFor();
      await expectEqual(() => readOutput(demo, "Envios"), 1);
    },
  },
  {
    name: "mutate() sem espera também trava, por clique e por Enter",
    run: async ({ page, demo }) => {
      const submit = demo.getByRole("button", {
        name: /^(Cadastrar|Enviando)/,
      });
      const mutation = submit.first();
      await mutation.dblclick();
      await expectEqual(() => mutation.textContent(), "Enviando...");
      // Sem force, o Playwright esperaria o botão sair do aria-disabled.
      await mutation.click({ force: true });
      await demo.getByLabel("Produto").focus();
      for (let press = 0; press < 6; press += 1) {
        await page.keyboard.down("Enter");
      }
      await page.keyboard.up("Enter");
      await expectEqual(() => mutation.textContent(), "Cadastrar");
      await expectEqual(() => readOutput(demo, "Envios da mutation"), 1);
    },
  },
  {
    name: "envio com erro não prende o botão",
    run: async ({ demo }) => {
      const submit = demo.getByRole("button", { name: "Salvar" }).first();
      await submit.click();
      const name = demo.getByLabel("Nome");
      await expectEqual(() => isFocused(name), true);
      await expectEqual(() => submit.getAttribute("aria-disabled"), "false");
      await name.fill("Bruno Exemplo");
      await name.press("Enter");
      await expectEqual(() => readOutput(demo, "Envios"), 1);
    },
  },
];
