import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, readOutput } from "../../scripts/e2e.util.ts";

export const scenarios: IE2eScenario[] = [
  {
    name: "valida a resposta, e 204 não quebra",
    run: async ({ demo }) => {
      await demo.getByRole("button", { name: "Buscar" }).click();
      await expectEqual(() => readOutput(demo, "Resultado"), {
        result: "ok",
        data: { id: 1, name: "Ana Souza" },
      });
      await demo.getByRole("button", { name: "Apagar (204)" }).click();
      await expectEqual(() => readOutput(demo, "Resultado"), {
        result: "ok",
        data: "[undefined]",
      });
    },
  },
  {
    name: "erro traz campos, e página em HTML não vai para a tela",
    run: async ({ demo }) => {
      await demo.getByRole("button", { name: "Criar com erro" }).click();
      await expectEqual(() => readOutput(demo, "Resultado"), {
        result: "erro",
        name: "ApiError",
        status: 422,
        message: "Confira os campos.",
        fieldErrors: { "address.zip": "CEP inválido" },
      });
      await demo
        .getByRole("button", { name: "Página de erro em HTML" })
        .click();
      await expectEqual(
        async () => (await readOutput(demo, "Resultado"))?.message,
        "O servidor não conseguiu responder. Tente de novo em instantes.",
      );
      await demo.getByRole("button", { name: "Fora do schema" }).click();
      await expectEqual(
        async () => (await readOutput(demo, "Resultado"))?.message,
        "O servidor respondeu em um formato inesperado.",
      );
    },
  },
  {
    name: "o signal chega ao fetch e cancela a chamada lenta",
    run: async ({ demo }) => {
      await demo.getByRole("button", { name: "Lenta" }).click();
      await demo.getByRole("button", { name: "Cancelar" }).first().click();
      await expectEqual(() => readOutput(demo, "Resultado"), {
        result: "cancelada",
      });
    },
  },
  {
    name: "erro do axios vira o mesmo ApiError",
    run: async ({ demo }) => {
      await demo.getByRole("button", { name: "Erro do axios" }).click();
      await expectEqual(() => readOutput(demo, "Erro normalizado"), {
        result: "erro",
        name: "ApiError",
        status: 409,
        message: "CPF já cadastrado",
        fieldErrors: { cpf: "Em uso" },
      });
    },
  },
];
