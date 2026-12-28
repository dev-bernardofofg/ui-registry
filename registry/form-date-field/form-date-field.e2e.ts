import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import {
  expectEqual,
  findState,
  isFocused,
  pasteText,
  readOutput,
} from "../../scripts/e2e.util.ts";

export const scenarios: IE2eScenario[] = [
  {
    name: "digitar põe a barra e guarda AAAA-MM-DD",
    run: async ({ demo }) => {
      const due = demo.getByLabel("Vencimento");
      await due.pressSequentially("10032026");
      await expectEqual(() => due.inputValue(), "10/03/2026");
      await expectEqual(() => readOutput(demo), {
        dueDay: "2026-03-10",
        birthDay: "",
      });
      await due.press("Backspace");
      await expectEqual(() => due.inputValue(), "10/03/202");
      await due.press("6");
      await due.fill("");
      await due.pressSequentially("1/3/2026");
      await expectEqual(() => due.inputValue(), "01/03/2026");
      await due.fill("");
      await expectEqual(() => readOutput(demo), { dueDay: "", birthDay: "" });
    },
  },
  {
    name: "31/02 acusa, não vira outra data e não é enviado, nem no opcional",
    run: async ({ demo }) => {
      const birth = demo.getByLabel("Nascimento (opcional)");
      await demo.getByLabel("Vencimento").pressSequentially("10032026");
      await birth.pressSequentially("31022026");
      await expectEqual(() => demo.getByRole("alert").count(), 1);
      await birth.blur();
      await expectEqual(
        () => demo.getByRole("alert").allTextContents(),
        ["Informe uma data que existe", "Informe a data da consulta"],
      );
      await expectEqual(() => birth.inputValue(), "31/02/2026");
      await demo.getByRole("button", { name: "Enviar" }).click();
      await expectEqual(() => isFocused(birth), true);
      await expectEqual(() => birth.getAttribute("aria-invalid"), "true");
      await expectEqual(
        () => demo.locator('[data-demo-output="Enviado"]').count(),
        0,
      );
      await birth.fill("");
      await birth.press("Enter");
      await expectEqual(() => readOutput(demo, "Enviado"), {
        dueDay: "2026-03-10",
        birthDay: "",
      });
    },
  },
  {
    name: "sem envio nem schema, a data que não existe já acusa ao sair",
    run: async ({ demo }) => {
      const hired = demo.getByLabel("Admissão");
      const wrong = demo
        .getByRole("alert")
        .filter({ hasText: /^Data inválida$/ });
      await hired.pressSequentially("31022026");
      await expectEqual(() => wrong.count(), 0);
      await hired.blur();
      await expectEqual(() => wrong.count(), 1);
    },
  },
  {
    name: "corrigir no meio não embaralha o resto",
    run: async ({ page, demo }) => {
      const issued = demo.getByLabel("Emissão");
      await issued.click();
      await issued.press("Home");
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("Delete");
      await page.keyboard.type("5");
      await expectEqual(() => issued.inputValue(), "15/03/2026");
    },
  },
  {
    name: "colar lê data brasileira e ISO",
    run: async ({ demo }) => {
      const due = demo.getByLabel("Vencimento");
      await pasteText(due, "1/4/2026");
      await expectEqual(() => due.inputValue(), "01/04/2026");
      await pasteText(due, "2026-03-20");
      await expectEqual(() => due.inputValue(), "20/03/2026");
    },
  },
  {
    name: "com o navegador em Tóquio, o dia clicado é o dia guardado",
    timeZone: "Asia/Tokyo",
    run: async ({ page, demo }) => {
      await findState(demo, "Preenchido")
        .getByRole("button", { name: "Abrir calendário" })
        .click();
      const selected = page.getByRole("button", { name: /10 de março/ });
      await expectEqual(() => isFocused(selected), true);
      await page.getByRole("button", { name: /12 de março/ }).click();
      await expectEqual(
        () => demo.getByLabel("Emissão").inputValue(),
        "12/03/2026",
      );
      await expectEqual(() => page.getByRole("dialog").count(), 0);
    },
  },
  {
    name: "hoje no calendário é o dia de São Paulo, às 22h, com o navegador em Tóquio",
    timeZone: "Asia/Tokyo",
    run: async ({ page, demo }) => {
      await page.clock.setFixedTime("2026-03-11T01:00:00Z");
      await page.reload();
      await findState(demo, "Vazio")
        .getByRole("button", { name: "Abrir calendário" })
        .click();
      await expectEqual(
        () =>
          page
            .getByRole("button", { name: /^Hoje/ })
            .getAttribute("aria-label"),
        "Hoje, terça-feira, 10 de março de 2026",
      );
    },
  },
  {
    name: "calendário em português, a partir de domingo, com limites",
    run: async ({ page, demo }) => {
      const due = demo.getByLabel("Vencimento");
      await due.pressSequentially("10032026");
      await demo
        .getByRole("button", { name: "Abrir calendário" })
        .first()
        .click();
      const calendar = page.getByRole("dialog", { name: "Calendário" });
      await expectEqual(
        () =>
          calendar
            .locator("thead th, [role=columnheader]")
            .first()
            .getAttribute("aria-label"),
        "domingo",
      );
      const day = (name: RegExp) => calendar.getByRole("button", { name });
      await expectEqual(
        () =>
          day(/ 1 de março|1º de março/)
            .first()
            .isDisabled(),
        true,
      );
      await expectEqual(
        () =>
          day(/ 2 de março/)
            .first()
            .isDisabled(),
        false,
      );
      await expectEqual(
        () => day(/mês anterior/).getAttribute("aria-disabled"),
        "true",
      );
    },
  },
  {
    name: "teclado escolhe no calendário e o foco volta ao botão",
    run: async ({ page, demo }) => {
      const trigger = findState(demo, "Preenchido").getByRole("button", {
        name: "Abrir calendário",
      });
      await trigger.focus();
      await page.keyboard.press("Enter");
      await expectEqual(
        () => isFocused(page.getByRole("button", { name: /10 de março/ })),
        true,
      );
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("Enter");
      await expectEqual(
        () => demo.getByLabel("Emissão").inputValue(),
        "11/03/2026",
      );
      await expectEqual(() => isFocused(trigger), true);
    },
  },
  {
    name: "funciona dentro de um Dialog, no celular",
    width: 375,
    run: async ({ page, demo }) => {
      await demo.getByRole("button", { name: "Remarcar" }).click();
      const dialog = page.getByRole("dialog", { name: "Remarcar" });
      await dialog.getByRole("button", { name: "Abrir calendário" }).click();
      await page.getByRole("dialog", { name: "Calendário" }).waitFor();
      await checkView({ page, demo });
      await page.getByRole("button", { name: /20 de março/ }).click();
      await expectEqual(
        () => dialog.getByLabel("Novo dia").inputValue(),
        "20/03/2026",
      );
      await expectEqual(() => dialog.isVisible(), true);
    },
  },
  {
    name: "clicar no dia já escolhido não apaga a data",
    run: async ({ page, demo }) => {
      await findState(demo, "Preenchido")
        .getByRole("button", { name: "Abrir calendário" })
        .click();
      await page.getByRole("button", { name: /10 de março/ }).click();
      await expectEqual(
        () => demo.getByLabel("Emissão").inputValue(),
        "10/03/2026",
      );
    },
  },
  {
    name: "envio vazio leva o foco ao campo, e o erro cabe no celular",
    width: 375,
    run: async ({ page, demo }) => {
      await demo.getByRole("button", { name: "Enviar" }).click();
      await expectEqual(() => isFocused(demo.getByLabel("Vencimento")), true);
      await checkView({ page, demo });
    },
  },
  {
    name: "abrir e fechar o calendário conta como visita ao campo",
    run: async ({ page, demo }) => {
      await demo
        .getByRole("button", { name: "Abrir calendário" })
        .first()
        .click();
      await page.getByRole("dialog", { name: "Calendário" }).waitFor();
      await page.mouse.click(2, 2);
      await expectEqual(() => page.getByRole("dialog").count(), 0);
      await expectEqual(
        () => demo.getByLabel("Vencimento").getAttribute("aria-invalid"),
        "true",
      );
    },
  },
  {
    name: "ano trocado acusa, e data compacta colada é lida certo",
    run: async ({ demo }) => {
      const birth = demo.getByLabel("Nascimento (opcional)");
      await birth.pressSequentially("10031026");
      await birth.blur();
      await expectEqual(
        () =>
          demo.getByRole("alert").filter({ hasText: "Confira o ano" }).count(),
        1,
      );
      await pasteText(birth, "20121010");
      await expectEqual(() => birth.inputValue(), "10/10/2012");
      await expectEqual(() => birth.getAttribute("aria-invalid"), "false");
    },
  },
];
