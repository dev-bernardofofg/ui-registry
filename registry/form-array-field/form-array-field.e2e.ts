import type { Locator } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import {
  expectEqual,
  findState,
  isFocused,
  readOutput,
} from "../../scripts/e2e.util.ts";

const findOrder = (demo: Locator) =>
  findState(
    demo,
    "Interativo: adicione, remova e envie. Nada sai do navegador.",
  );

const findRow = (scope: Locator, name: string) =>
  scope.getByRole("group", { name, exact: true });

export const scenarios: IE2eScenario[] = [
  {
    name: "clique duplo em Remover tira uma linha só",
    run: async ({ demo }) => {
      const kit = findRow(demo, "kit 1");
      const pieces = kit.getByLabel("Peça", { exact: true });
      await kit
        .getByRole("button", { name: "Remover peça 1", exact: true })
        .dblclick();
      await expectEqual(() => pieces.count(), 19);
      await expectEqual(() => pieces.first().inputValue(), "P2");
    },
  },
  {
    name: "de 20 linhas aninhadas, remover 12 em sequência preserva as outras 8",
    run: async ({ demo }) => {
      const kit = findRow(demo, "kit 1");
      // Do meio, do começo e do fim. A posição muda a cada remoção.
      const removals = [5, 5, 5, 1, 1, 10, 10, 3, 3, 11, 10, 9];
      const codes = Array.from({ length: 20 }, (_, index) => `P${index + 1}`);
      // Editado antes: o texto novo precisa seguir a linha.
      await kit.getByLabel("Peça", { exact: true }).nth(19).fill("P20-novo");
      codes[19] = "P20-novo";
      for (const position of removals) {
        await kit
          .getByRole("button", {
            name: `Remover peça ${position}`,
            exact: true,
          })
          .click();
        codes.splice(position - 1, 1);
      }
      await expectEqual(
        () =>
          kit
            .getByLabel("Peça", { exact: true })
            .evaluateAll((inputs) =>
              inputs.map((input) => input.getAttribute("value")),
            ),
        codes,
      );
      await demo.getByRole("button", { name: "Enviar kits" }).click();
      await expectEqual(
        () => readOutput(demo, "Kits enviados"),
        [["Kit escolar", ...codes].join(" "), "Kit viagem V1"],
      );
    },
  },
  {
    name: "remover o kit de cima mantém o de baixo, e o que se digita depois vai junto",
    run: async ({ demo }) => {
      await demo.getByRole("button", { name: "Remover kit 1" }).click();
      const kit = findRow(demo, "kit 1");
      await expectEqual(
        () => kit.getByLabel("Nome do kit").inputValue(),
        "Kit viagem",
      );
      await kit.getByRole("button", { name: "Adicionar peça" }).click();
      const added = kit.getByLabel("Peça", { exact: true }).nth(1);
      await expectEqual(() => isFocused(added), true);
      await added.fill("V2");
      await demo.getByRole("button", { name: "Enviar kits" }).click();
      await expectEqual(
        () => readOutput(demo, "Kits enviados"),
        ["Kit viagem V1 V2"],
      );
    },
  },
  {
    name: "foco vai para a linha nova, e depois de remover, para a vizinha",
    width: 375,
    run: async ({ page, demo }) => {
      const order = findOrder(demo);
      const add = order.getByRole("button", { name: "Adicionar produto" });
      await add.press("Enter");
      const second = findRow(order, "produto 2").getByLabel("Produto");
      await expectEqual(() => isFocused(second), true);
      await add.press("Enter");
      await expectEqual(
        () => isFocused(findRow(order, "produto 3").getByLabel("Produto")),
        true,
      );
      // No limite, o botão dá lugar ao aviso.
      await expectEqual(() => add.count(), 0);
      await order.getByText("Limite de 3 atingido").waitFor();

      const remove = (position: number) =>
        order.getByRole("button", { name: `Remover produto ${position}` });
      await remove(2).press("Enter");
      await expectEqual(() => isFocused(remove(2)), true);
      await page.keyboard.press("Enter");
      await expectEqual(() => isFocused(remove(1)), true);
      await page.keyboard.press("Enter");
      await expectEqual(() => isFocused(add), true);
      await order.getByText("Lista vazia").waitFor();
    },
  },
  {
    name: "erro da linha nova recebe o foco antes do campo que está abaixo",
    run: async ({ demo }) => {
      const order = findOrder(demo);
      await order.getByRole("button", { name: "Adicionar produto" }).click();
      const submit = order.getByRole("button", { name: "Enviar pedido" });
      await submit.click();
      const row = findRow(order, "produto 2");
      await expectEqual(() => isFocused(row.getByLabel("Produto")), true);
      await row.getByLabel("Produto").fill("Caneta");
      await submit.click();
      await expectEqual(() => isFocused(row.getByLabel("Quantidade")), true);
      await row.getByLabel("Quantidade").fill("5");
      await submit.click();
      const notes = order.getByLabel("Observação");
      await expectEqual(() => isFocused(notes), true);
      await notes.fill("Entregar à tarde");
      await submit.click();
      // O id do dado chega igual: não vira o id que o useFieldArray cria.
      await expectEqual(() => readOutput(demo, "Pedido enviado"), {
        customer: "Ana Exemplo",
        items: [
          { id: "item-7", product: "Caderno", quantity: 2 },
          { id: "", product: "Caneta", quantity: 5 },
        ],
        notes: "Entregar à tarde",
      });
    },
  },
  {
    name: "erro da lista inteira aparece, recebe o foco e some ao corrigir",
    run: async ({ demo }) => {
      const order = findOrder(demo);
      const list = order.getByRole("group", { name: "Produtos", exact: true });
      const submit = order.getByRole("button", { name: "Enviar pedido" });
      const message = order.getByText("Adicione ao menos um produto");
      await order.getByRole("button", { name: "Remover produto 1" }).click();
      await submit.click();
      await message.waitFor();
      await expectEqual(() => isFocused(list), true);
      await order.getByRole("button", { name: "Adicionar produto" }).click();
      await expectEqual(() => message.count(), 0);

      // Com linhas, o React Hook Form guarda o erro em outro lugar.
      await order.getByRole("button", { name: "Adicionar produto" }).click();
      for (const position of [1, 2]) {
        const row = findRow(order, `produto ${position}`);
        await row.getByLabel("Produto").fill("Caderno");
        await row.getByLabel("Quantidade").fill("1");
      }
      await submit.click();
      await expectEqual(() => isFocused(list), true);
      await expectEqual(async () => {
        const ids = (await list.getAttribute("aria-describedby")) || "";
        const [, errorId] = ids.split(" ");
        return order.locator(`[id="${errorId}"]`).textContent();
      }, "Há produto repetido");
    },
  },
  {
    name: "mínimo esconde remover, e desfazer traz a lista do começo",
    run: async ({ demo }) => {
      const phones = findState(demo, "Com mínimo de 1");
      const remove = phones.getByRole("button", { name: /^Remover/ });
      await expectEqual(() => remove.count(), 0);
      const add = phones.getByRole("button", { name: "Adicionar telefone" });
      await add.click();
      await expectEqual(() => remove.count(), 2);
      await remove.first().click();
      await expectEqual(() => remove.count(), 0);
      await expectEqual(() => isFocused(add), true);

      const order = findOrder(demo);
      await order.getByRole("button", { name: "Remover produto 1" }).click();
      await order.getByRole("button", { name: "Desfazer" }).click();
      const product = findRow(order, "produto 1").getByLabel("Produto");
      await expectEqual(() => product.inputValue(), "Caderno");
      // Depois do reset, o foco no erro continua na ordem da tela.
      await product.fill("");
      await order.getByRole("button", { name: "Enviar pedido" }).click();
      await expectEqual(() => isFocused(product), true);
      const disabled = findState(demo, "Desabilitado");
      await expectEqual(() => disabled.getByRole("button").count(), 0);
    },
  },
];
