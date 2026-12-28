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
    name: "com o navegador em Tóquio, a hora mostrada e guardada é a de São Paulo",
    timeZone: "Asia/Tokyo",
    run: async ({ demo }) => {
      await expectEqual(
        () => demo.getByLabel("Horário de Brasília").inputValue(),
        "10/03/2026 22:00",
      );
      await expectEqual(
        () => demo.getByLabel("Horário de Manaus").inputValue(),
        "10/03/2026 21:00",
      );
      await demo.getByLabel("Início").pressSequentially("100320262230");
      await expectEqual(
        () => demo.getByLabel("Início").inputValue(),
        "10/03/2026 22:30",
      );
      await expectEqual(() => readOutput(demo), {
        startsAt: "2026-03-11T01:30:00.000Z",
        reminderAt: "",
      });
    },
  },
  {
    name: "trocar o dia no calendário mantém a hora, com o navegador em Tóquio",
    timeZone: "Asia/Tokyo",
    run: async ({ page, demo }) => {
      await findState(demo, "Mesmo instante em dois fusos")
        .getByRole("button", { name: "Abrir calendário" })
        .first()
        .click();
      await expectEqual(
        () => isFocused(page.getByRole("button", { name: /10 de março/ })),
        true,
      );
      await page.getByRole("button", { name: /12 de março/ }).click();
      await expectEqual(
        () => demo.getByLabel("Horário de Brasília").inputValue(),
        "12/03/2026 22:00",
      );
      await expectEqual(
        async () => (await readOutput(demo, "Guardado")).filled,
        "2026-03-13T01:00:00.000Z",
      );
    },
  },
  {
    name: "no celular, escolher o dia sem hora leva a pessoa a digitar a hora",
    width: 375,
    run: async ({ page, demo }) => {
      await page.clock.setFixedTime("2026-03-11T01:00:00Z");
      await page.reload();
      const start = demo.getByLabel("Início");
      await demo
        .getByRole("button", { name: "Abrir calendário" })
        .first()
        .click();
      await page.getByRole("dialog", { name: "Calendário" }).waitFor();
      await checkView({ page, demo });
      await page.getByRole("button", { name: /12 de março/ }).click();
      await expectEqual(() => isFocused(start), true);
      await expectEqual(() => start.inputValue(), "12/03/2026");
      await page.keyboard.type("0915");
      await expectEqual(() => start.inputValue(), "12/03/2026 09:15");
      await expectEqual(() => readOutput(demo), {
        startsAt: "2026-03-12T12:15:00.000Z",
        reminderAt: "",
      });
    },
  },
  {
    name: "sem hora, ou com hora que não existe, acusa e não envia",
    run: async ({ demo }) => {
      const start = demo.getByLabel("Início");
      const reminder = demo.getByLabel("Lembrete (opcional)");
      await start.pressSequentially("10032026");
      await start.blur();
      await expectEqual(
        () =>
          demo
            .getByRole("alert")
            .filter({ hasText: "Data ou hora inválida" })
            .count(),
        1,
      );
      await start.press("End");
      await start.pressSequentially("0930");
      await reminder.pressSequentially("100320262510");
      await reminder.press("Enter");
      await expectEqual(() => isFocused(reminder), true);
      await expectEqual(() => reminder.inputValue(), "10/03/2026 25:10");
      await expectEqual(
        () => demo.locator('[data-demo-output="Enviado"]').count(),
        0,
      );
      await reminder.fill("");
      await reminder.press("Enter");
      await expectEqual(() => readOutput(demo, "Enviado"), {
        startsAt: "2026-03-10T12:30:00.000Z",
        reminderAt: "",
      });
    },
  },
  {
    name: "editar o ano dígito a dígito não troca a hora",
    run: async ({ demo }) => {
      const brasilia = demo.getByLabel("Horário de Brasília");
      await brasilia.click();
      await brasilia.evaluate((input: HTMLInputElement) =>
        input.setSelectionRange(6, 10),
      );
      await brasilia.pressSequentially("2027");
      await expectEqual(() => brasilia.inputValue(), "10/03/2027 22:00");
      await expectEqual(
        async () => (await readOutput(demo, "Guardado")).filled,
        "2027-03-11T01:00:00.000Z",
      );
    },
  },
  {
    name: "colar instante converte, e colar hora de outro fuso ou com PM acusa",
    run: async ({ demo }) => {
      const start = demo.getByLabel("Início");
      const wrong = demo
        .getByRole("alert")
        .filter({ hasText: "Data ou hora inválida" });
      await pasteText(start, "2026-03-11T01:00Z");
      await expectEqual(() => start.inputValue(), "10/03/2026 22:00");
      await expectEqual(
        async () => (await readOutput(demo)).startsAt,
        "2026-03-11T01:00:00.000Z",
      );
      for (const text of ["2026-03-11 01:00 UTC", "10/03/2026 10:30 PM"]) {
        await pasteText(start, text);
        await start.blur();
        await expectEqual(() => start.inputValue(), text);
        await expectEqual(() => wrong.count(), 1);
      }
    },
  },
  {
    name: "na hora repetida, escolher o mesmo dia não muda o instante",
    run: async ({ page, demo }) => {
      const state = findState(demo, "Mesmo instante em dois fusos");
      const brasilia = demo.getByLabel("Horário de Brasília");
      // 23:30 aconteceu duas vezes. Esta é a segunda.
      await pasteText(brasilia, "2018-02-18T02:30:00Z");
      await expectEqual(() => brasilia.inputValue(), "17/02/2018 23:30");
      await state
        .getByRole("button", { name: "Abrir calendário" })
        .first()
        .click();
      await page.getByRole("button", { name: /17 de fevereiro/ }).click();
      await expectEqual(() => page.getByRole("dialog").count(), 0);
      await expectEqual(
        async () => (await readOutput(demo, "Guardado")).filled,
        "2018-02-18T02:30:00.000Z",
      );
    },
  },
  {
    name: "a última noite do ano 9999 acusa, sem erro na página",
    run: async ({ demo }) => {
      const start = demo.getByLabel("Início");
      await start.pressSequentially("311299992300");
      await start.blur();
      await expectEqual(() => start.inputValue(), "31/12/9999 23:00");
      await expectEqual(() => start.getAttribute("aria-invalid"), "true");
    },
  },
];
