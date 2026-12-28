import type { Locator } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import {
  expectEqual,
  findState,
  isFocused,
  readOutput,
} from "../../scripts/e2e.util.ts";

const FIRST = {
  name: "Ana Exemplo",
  phone: "(00) 90000-0001",
  address: { city: "Recife", district: "Boa Vista" },
  contacts: [{ name: "Bruno" }],
};
const SECOND = {
  name: "Ana do Servidor",
  phone: "(00) 90000-0002",
  address: { city: "Natal", district: "Centro" },
  contacts: [{ name: "Carla" }, { name: "Davi" }],
};

const findVersions = (demo: Locator) =>
  findState(
    demo,
    "Interativo: edite e simule a atualização. Nada sai do navegador.",
  );

const waitQuery = (demo: Locator) =>
  expectEqual(() => readOutput(demo, "Consulta"), "idle");

// Cada valor que passou pelo campo: o antigo que pisca some antes de um expectEqual ver.
const recordValues = (field: Locator) =>
  field.evaluate(async (input) => {
    const seen: string[] = [];
    const deadline = performance.now() + 1800;
    while (performance.now() < deadline) {
      if (
        input instanceof HTMLInputElement &&
        seen[seen.length - 1] !== input.value
      ) {
        seen.push(input.value);
      }
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    return seen;
  });

export const scenarios: IE2eScenario[] = [
  {
    name: "com useQuery: depois de salvar, o valor antigo não volta nem pisca",
    run: async ({ demo }) => {
      const name = demo.getByLabel("Titular");
      await expectEqual(() => name.inputValue(), "Ana");
      await name.fill("Bia");
      await demo.getByRole("button", { name: "Salvar conta" }).click();
      const seen = await recordValues(name);
      await expectEqual(() => Promise.resolve(seen), ["Bia"]);
      await waitQuery(demo);
      await expectEqual(() => name.inputValue(), "Bia");
    },
  },
  {
    name: "com a consulta falhando, o envio seguinte leva o valor salvo",
    run: async ({ demo }) => {
      const name = demo.getByLabel("Titular");
      const save = demo.getByRole("button", { name: "Salvar conta" });
      await expectEqual(() => name.inputValue(), "Ana");
      await demo.getByRole("button", { name: "Derrubar a consulta" }).click();
      await name.fill("Bia");
      await save.click();
      const seen = await recordValues(name);
      await expectEqual(() => Promise.resolve(seen), ["Bia"]);
      await waitQuery(demo);
      await demo.getByLabel("Ramal").fill("2");
      await save.click();
      await expectEqual(
        () => readOutput(demo, "Enviados"),
        [
          { name: "Bia", phone: "1" },
          { name: "Bia", phone: "2" },
        ],
      );
    },
  },
  {
    name: "consulta que responde durante o envio não desfaz o que foi salvo",
    run: async ({ demo }) => {
      const name = demo.getByLabel("Titular");
      await expectEqual(() => name.inputValue(), "Ana");
      // Muda o que está no servidor antes do envio: a resposta chega diferente da que está na tela.
      await demo.getByRole("button", { name: "Alguém mudou o ramal" }).click();
      await demo.getByRole("button", { name: "Consultar de novo" }).click();
      await demo.getByRole("button", { name: "Derrubar a consulta" }).click();
      await name.fill("Bia");
      await demo.getByRole("button", { name: "Salvar conta" }).click();
      const seen = await recordValues(name);
      await expectEqual(() => Promise.resolve(seen), ["Bia"]);
      await waitQuery(demo);
      await expectEqual(() => name.inputValue(), "Bia");
    },
  },
  {
    name: "sem edição, tudo acompanha o servidor, e nada conta como alteração",
    run: async ({ demo }) => {
      const form = findVersions(demo);
      await form.getByRole("button", { name: "Chegou a versão 1" }).click();
      await expectEqual(() => readOutput(demo), FIRST);
      await expectEqual(() => form.getByLabel("Cidade").inputValue(), "Recife");
      await expectEqual(() => readOutput(demo, "Alterado"), false);
      await form.getByRole("button", { name: "Chegou a versão 2" }).click();
      await expectEqual(() => readOutput(demo), SECOND);
      await expectEqual(() => form.getByLabel("Nome do contato").count(), 2);
      await expectEqual(() => form.getByLabel("Bairro").inputValue(), "Centro");
      await expectEqual(() => readOutput(demo, "Alterado"), false);
    },
  },
  {
    name: "o digitado fica, inclusive apagado e em objeto, e o resto atualiza",
    width: 375,
    run: async ({ demo }) => {
      const form = findVersions(demo);
      await form.getByRole("button", { name: "Chegou a versão 1" }).click();
      await form.getByLabel("Nome", { exact: true }).fill("");
      await form.getByLabel("Cidade").fill("Olinda");
      await form.getByRole("button", { name: "Chegou a versão 2" }).click();
      await expectEqual(() => readOutput(demo), {
        ...SECOND,
        name: "",
        address: { city: "Olinda", district: "Centro" },
      });
      await expectEqual(
        () => form.getByLabel("Telefone").inputValue(),
        "(00) 90000-0002",
      );
      await expectEqual(() => form.getByLabel("Cidade").inputValue(), "Olinda");
      await expectEqual(() => readOutput(demo, "Alterado"), true);
    },
  },
  {
    name: "digitando em uma linha, a atualização não tira o foco nem mistura a lista",
    run: async ({ page, demo }) => {
      const form = findVersions(demo);
      await form.getByRole("button", { name: "Chegou a versão 1" }).click();
      const contact = form.getByLabel("Nome do contato");
      await contact.press("End");
      await page.keyboard.type(" No");
      await demo
        .getByRole("button", { name: "Chegou a versão 2" })
        .dispatchEvent("click");
      await expectEqual(
        () => form.getByLabel("Telefone").inputValue(),
        "(00) 90000-0002",
      );
      await expectEqual(() => isFocused(contact), true);
      await page.keyboard.type("vo");
      await expectEqual(() => readOutput(demo), {
        ...SECOND,
        contacts: [{ name: "Bruno Novo" }],
      });
    },
  },
  {
    name: "atualização durante o envio espera, e o botão continua ocupado",
    run: async ({ demo }) => {
      const form = findVersions(demo);
      await form.getByRole("button", { name: "Chegou a versão 1" }).click();
      await form.getByLabel("Nome", { exact: true }).fill("Ana Nova");
      const save = form.locator('button[type="submit"]');
      await save.click();
      await demo
        .getByRole("button", { name: "Chegou a versão 2" })
        .dispatchEvent("click");
      await expectEqual(() => save.getAttribute("aria-disabled"), "true");
      await save.dispatchEvent("click");
      await expectEqual(() => save.getAttribute("aria-disabled"), "false");
      await expectEqual(() => readOutput(demo), { ...FIRST, name: "Ana Nova" });
      await expectEqual(() => readOutput(demo, "Alterado"), false);
      await expectEqual(() => readOutput(demo, "Envios"), 1);
    },
  },
  {
    name: "erro some do campo que o servidor preencheu",
    run: async ({ demo }) => {
      const form = findVersions(demo);
      await form.getByRole("button", { name: "Salvar" }).click();
      await expectEqual(
        () => form.getByRole("alert").allTextContents(),
        ["Informe o nome", "Informe o telefone"],
      );
      await form.getByLabel("Nome", { exact: true }).fill("Eva");
      await form.getByRole("button", { name: "Chegou a versão 1" }).click();
      await expectEqual(() => form.getByRole("alert").count(), 0);
      await expectEqual(() => readOutput(demo), { ...FIRST, name: "Eva" });
    },
  },
];
