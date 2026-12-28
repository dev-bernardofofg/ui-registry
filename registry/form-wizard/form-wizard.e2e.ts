import type { Locator, Page } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import { expectEqual, isFocused, readOutput } from "../../scripts/e2e.util.ts";

const REPEATED_PRESSES = 6;
const PRESS_INTERVAL_MS = 80;
// Mais que a validação na API da demo.
const CHECK_MS = 600;

const findTitle = (demo: Locator, name: string) =>
  demo.getByRole("heading", { name });
const findNext = (demo: Locator) =>
  demo.getByRole("button", { name: "Continuar" });

async function fillEvent(demo: Locator, email = "ana@example.com") {
  await demo.getByLabel("Nome do evento").fill("Feira de livros");
  await demo.getByLabel("E-mail").fill(email);
  await demo.getByLabel("Limite de convidados").fill("1");
  await findNext(demo).click();
  await findTitle(demo, "Etapa 2 de 3 Convidados").waitFor();
}

async function addGuest(page: Page, demo: Locator, name: string) {
  await demo.getByRole("button", { name: "Adicionar convidado" }).click();
  // O foco já está no campo da linha nova.
  await page.keyboard.type(name);
}

async function finish(demo: Locator) {
  await findNext(demo).click();
  await demo.getByLabel("Observação").fill("Entrada livre");
  await demo.getByRole("button", { name: "Criar evento" }).click();
}

const readErrors = (demo: Locator) => demo.getByRole("alert").allTextContents();

export const scenarios: IE2eScenario[] = [
  {
    name: "regra que aponta para a etapa seguinte não prende na primeira",
    run: async ({ page, demo }) => {
      await demo.getByLabel("Nome do evento").fill("Festival");
      await demo.getByLabel("E-mail").fill("ana@example.com");
      await demo.getByLabel("Limite de convidados").fill("500");
      await findNext(demo).click();
      await findTitle(demo, "Etapa 2 de 3 Convidados").waitFor();
      await addGuest(page, demo, "Bruno");
      await finish(demo);
      const notes = demo.getByLabel("Observação");
      await expectEqual(
        () => readErrors(demo),
        ["Evento grande: descreva a segurança"],
      );
      await expectEqual(() => isFocused(notes), true);
    },
  },
  {
    name: "Enter repetido depois de salvar não envia de novo, e editar libera",
    run: async ({ page, demo }) => {
      const readCount = async () =>
        (await readOutput(demo, "Eventos criados")).length;
      await fillEvent(demo, "rapido@example.com");
      await addGuest(page, demo, "Bruno");
      await findNext(demo).click();
      const notes = demo.getByLabel("Observação");
      await notes.fill("Entrada livre");
      for (let press = 0; press < REPEATED_PRESSES; press += 1) {
        await notes.press("Enter");
        await page.waitForTimeout(PRESS_INTERVAL_MS);
      }
      await expectEqual(readCount, 1);
      await notes.fill("Entrada paga");
      await notes.press("Enter");
      await expectEqual(readCount, 2);
    },
  },
  {
    name: "em dialog dentro de outro formulário, não envia o de fora",
    run: async ({ page, demo }) => {
      await demo.getByRole("button", { name: "Novo crachá" }).click();
      const dialog = page.getByRole("dialog");
      await dialog.getByLabel("Nome no crachá").fill("Ana");
      await page.keyboard.press("Enter");
      await findTitle(dialog, "Etapa 2 de 3 Trabalho").waitFor();
      await dialog.getByLabel("Função").fill("Recepção");
      await page.keyboard.press("Enter");
      await dialog.getByLabel("Código").fill("A1");
      await page.keyboard.press("Enter");
      await expectEqual(() => readOutput(demo, "Crachás"), ["Ana"]);
      await expectEqual(() => dialog.count(), 0);
      await expectEqual(() => readOutput(demo, "Envios do de fora"), 0);
    },
  },
  {
    name: "Voltar durante a validação na API não pula etapa, e o botão avisa",
    width: 375,
    run: async ({ page, demo }) => {
      await demo.getByRole("button", { name: "Novo crachá" }).click();
      const dialog = page.getByRole("dialog");
      const name = dialog.getByLabel("Nome no crachá");
      await name.fill("Ana");
      await findNext(dialog).click();
      await dialog.getByRole("button", { name: "Verificando..." }).waitFor();
      await findTitle(dialog, "Etapa 2 de 3 Trabalho").waitFor();
      await dialog.getByLabel("Função").fill("Recepção");
      await findNext(dialog).click();
      await dialog.getByRole("button", { name: "Voltar" }).click();
      await findTitle(dialog, "Etapa 1 de 3 Pessoa").waitFor();
      await page.waitForTimeout(CHECK_MS);
      await expectEqual(() => name.count(), 1);
      await name.fill("Repetido");
      await findNext(dialog).click();
      await expectEqual(() => readErrors(dialog), ["Este nome já tem crachá"]);
    },
  },
  {
    name: "Continuar valida só a etapa, foca o primeiro erro, e ele some ao editar",
    width: 375,
    run: async ({ page, demo }) => {
      // Ao abrir a página, o foco não é roubado.
      await expectEqual(
        () => isFocused(findTitle(demo, "Etapa 1 de 3 Evento")),
        false,
      );
      await findNext(demo).click();
      const name = demo.getByLabel("Nome do evento");
      await expectEqual(() => isFocused(name), true);
      await expectEqual(
        () => readErrors(demo),
        ["Informe o nome do evento", "E-mail inválido", "Informe o limite"],
      );
      await checkView({ page, demo });
      await name.fill("Feira");
      await expectEqual(
        () => readErrors(demo),
        ["E-mail inválido", "Informe o limite"],
      );
      await fillEvent(demo);
      const title = findTitle(demo, "Etapa 2 de 3 Convidados");
      await expectEqual(() => isFocused(title), true);
      // A etapa nova chega sem erro.
      await expectEqual(() => readErrors(demo), []);

      await findNext(demo).click();
      await expectEqual(
        () => readErrors(demo),
        ["Adicione ao menos um convidado"],
      );
      await demo.getByRole("button", { name: "Adicionar convidado" }).click();
      await expectEqual(() => readErrors(demo), []);
      await findNext(demo).click();
      await expectEqual(() => readErrors(demo), ["Informe o convidado"]);
      await expectEqual(
        () => isFocused(demo.getByLabel("Nome", { exact: true })),
        true,
      );
    },
  },
  {
    name: "voltar e avançar não perde dado, nem o de lista",
    run: async ({ page, demo }) => {
      await fillEvent(demo);
      await addGuest(page, demo, "Bruno");
      const back = demo.getByRole("button", { name: "Voltar" });
      await back.click();
      await expectEqual(
        () => isFocused(findTitle(demo, "Etapa 1 de 3 Evento")),
        true,
      );
      await expectEqual(
        () => demo.getByLabel("Nome do evento").inputValue(),
        "Feira de livros",
      );
      await expectEqual(
        () => demo.getByLabel("Limite de convidados").inputValue(),
        "1",
      );
      await findNext(demo).click();
      await expectEqual(
        () => demo.getByLabel("Nome", { exact: true }).inputValue(),
        "Bruno",
      );
      await finish(demo);
      await expectEqual(
        () => readOutput(demo, "Eventos criados"),
        [
          {
            name: "Feira de livros",
            email: "ana@example.com",
            limit: 1,
            guests: [{ name: "Bruno" }],
            notes: "Entrada livre",
          },
        ],
      );
    },
  },
  {
    name: "regra entre etapas roda no fim e volta para a etapa do erro",
    run: async ({ page, demo }) => {
      await fillEvent(demo);
      await addGuest(page, demo, "Bruno");
      await addGuest(page, demo, "Carla");
      await finish(demo);
      const limit = demo.getByLabel("Limite de convidados");
      await expectEqual(() => isFocused(limit), true);
      await findTitle(demo, "Etapa 1 de 3 Evento").waitFor();
      await expectEqual(
        () => readErrors(demo),
        ["Há mais convidados do que o limite"],
      );
      await limit.fill("2");
      await expectEqual(() => readErrors(demo), []);
      await findNext(demo).click();
      await findTitle(demo, "Etapa 2 de 3 Convidados").waitFor();
      await findNext(demo).click();
      await demo.getByRole("button", { name: "Criar evento" }).click();
      await expectEqual(
        async () => (await readOutput(demo, "Eventos criados")).length,
        1,
      );
    },
  },
  {
    name: "erro da API volta para a etapa do campo, e o geral aparece na última",
    run: async ({ page, demo }) => {
      await fillEvent(demo, "usado@example.com");
      await addGuest(page, demo, "Bruno");
      await finish(demo);
      const email = demo.getByLabel("E-mail");
      await expectEqual(() => isFocused(email), true);
      await expectEqual(
        () => readErrors(demo),
        ["E-mail já usado em outro evento"],
      );
      await email.fill("erro@example.com");
      await expectEqual(() => readErrors(demo), []);
      await findNext(demo).click();
      await findTitle(demo, "Etapa 2 de 3 Convidados").waitFor();
      await findNext(demo).click();
      await demo.getByRole("button", { name: "Criar evento" }).click();
      await expectEqual(
        () => readErrors(demo),
        ["Serviço fora do ar. Tente de novo."],
      );
      await expectEqual(
        () => demo.getByLabel("Observação").inputValue(),
        "Entrada livre",
      );
      await expectEqual(() => readOutput(demo, "Eventos criados"), []);
    },
  },
  {
    name: "clique duplo e Enter repetido não pulam etapa nem enviam antes da hora",
    run: async ({ page, demo }) => {
      await fillEvent(demo);
      await addGuest(page, demo, "Bruno");
      await demo.getByRole("button", { name: "Voltar" }).click();
      // Dois envios antes de a validação do primeiro terminar.
      await demo
        .locator("form")
        .first()
        .evaluate((form) => {
          if (!(form instanceof HTMLFormElement)) return;
          form.requestSubmit();
          form.requestSubmit();
        });
      await expectEqual(
        () => isFocused(findTitle(demo, "Etapa 2 de 3 Convidados")),
        true,
      );
      await findNext(demo).dblclick();
      await findTitle(demo, "Etapa 3 de 3 Detalhes").waitFor();
      await expectEqual(() => readErrors(demo), []);
      await demo.getByRole("button", { name: "Voltar" }).click();
      await demo.getByLabel("Nome", { exact: true }).focus();
      await page.keyboard.press("Enter");
      await page.keyboard.press("Enter");
      await expectEqual(
        () => isFocused(findTitle(demo, "Etapa 3 de 3 Detalhes")),
        true,
      );
      await expectEqual(() => readErrors(demo), []);
      await demo.getByLabel("Observação").fill("Entrada livre");
      await demo.getByRole("button", { name: "Criar evento" }).dblclick();
      await expectEqual(
        async () => (await readOutput(demo, "Eventos criados")).length,
        1,
      );
    },
  },
  {
    name: "trocar de etapa não desmonta o guard, e ele protege em qualquer uma",
    run: async ({ page, demo }) => {
      const readCount = () => readOutput(demo, "Vezes que o guard montou");
      // O modo estrito, só em desenvolvimento, monta duas vezes ao abrir.
      const initialCount = await readCount();
      await fillEvent(demo);
      await addGuest(page, demo, "Bruno");
      await findNext(demo).click();
      await findTitle(demo, "Etapa 3 de 3 Detalhes").waitFor();
      await demo.getByRole("button", { name: "Voltar" }).click();
      await findTitle(demo, "Etapa 2 de 3 Convidados").waitFor();
      await expectEqual(readCount, initialCount);
      await expectEqual(async () => initialCount > 0, true);
      const opened = page.waitForEvent("dialog");
      await page.evaluate(() => {
        setTimeout(() => window.location.reload());
      });
      const dialog = await opened;
      await expectEqual(async () => dialog.type(), "beforeunload");
      await dialog.dismiss();
    },
  },
];
