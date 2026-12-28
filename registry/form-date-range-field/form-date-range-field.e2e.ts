import type { Page } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { checkView } from "../../scripts/e2e-page.util.ts";
import { expectEqual, isFocused, readOutput } from "../../scripts/e2e.util.ts";

// 22h do dia 10 em São Paulo: em Tóquio e em UTC já é dia 11.
const LATE_IN_SAO_PAULO = "2026-03-11T01:00:00Z";

async function openLate(page: Page) {
  await page.clock.setFixedTime(LATE_IN_SAO_PAULO);
  await page.reload();
}

export const scenarios: IE2eScenario[] = [
  {
    name: "não fecha no primeiro clique nem grava período pela metade, em Tóquio",
    timeZone: "Asia/Tokyo",
    run: async ({ page, demo }) => {
      await openLate(page);
      await demo.getByRole("button", { name: /^Hospedagem/ }).click();
      await page.getByRole("button", { name: /12 de março/ }).click();
      await expectEqual(
        () => page.getByText("Escolha o último dia").count(),
        1,
      );
      await expectEqual(() => readOutput(demo), { stay: { from: "", to: "" } });
      await page.getByRole("button", { name: / 9 de março/ }).click();
      await expectEqual(() => readOutput(demo), {
        stay: { from: "2026-03-09", to: "2026-03-12" },
      });
      await expectEqual(() => page.getByRole("dialog").count(), 0);
    },
  },
  {
    name: "o último dia vai inteiro para a API",
    timeZone: "Asia/Tokyo",
    run: async ({ page, demo }) => {
      await openLate(page);
      await demo.getByRole("button", { name: /^Hospedagem/ }).click();
      await page.getByRole("button", { name: / 9 de março/ }).click();
      await page.getByRole("button", { name: /12 de março/ }).click();
      await demo.getByRole("button", { name: "Enviar" }).click();
      await expectEqual(() => readOutput(demo, "Enviado para a API"), {
        from: "2026-03-09T03:00:00.000Z",
        to: "2026-03-13T02:59:59.999Z",
      });
    },
  },
  {
    name: "erro do período aparece uma vez, com foco no botão, e some ao corrigir",
    width: 375,
    run: async ({ page, demo }) => {
      await page.clock.setFixedTime("2026-03-11T01:00:00Z");
      await page.reload();
      const stay = demo.getByRole("button", { name: /^Hospedagem/ });
      const alert = demo
        .getByRole("alert")
        .filter({ hasText: /Escolha (o período$|até)/ });
      await demo.getByRole("button", { name: "Enviar" }).click();
      await expectEqual(() => alert.allTextContents(), ["Escolha o período"]);
      await expectEqual(() => isFocused(stay), true);
      await checkView({ page, demo });

      await stay.click();
      await page.getByRole("button", { name: / 9 de março/ }).click();
      await page.getByRole("button", { name: /30 de março/ }).click();
      await expectEqual(() => alert.allTextContents(), ["Escolha até 10 dias"]);
      await stay.click();
      await checkView({ page, demo });
      await page.getByRole("button", { name: / 9 de março/ }).click();
      await page.getByRole("button", { name: /10 de março/ }).click();
      await expectEqual(() => alert.count(), 0);
    },
  },
  {
    name: "atalho grava o período inteiro",
    timeZone: "Asia/Tokyo",
    run: async ({ page, demo }) => {
      await openLate(page);
      await demo.getByRole("button", { name: /^Apuração/ }).click();
      await page.getByRole("button", { name: "Últimos 7 dias" }).click();
      await expectEqual(
        async () => (await readOutput(demo, "Guardado")).presets,
        { from: "2026-03-04", to: "2026-03-10" },
      );
    },
  },
  {
    name: "o nome do botão tem a label e o período, e clicar na label abre",
    run: async ({ page, demo }) => {
      const trip = demo.getByRole("button", {
        name: "Viagem 05/03/2026 a 10/03/2026",
      });
      await expectEqual(() => trip.count(), 1);
      await demo.getByText("Viagem", { exact: true }).click();
      await expectEqual(() => page.getByRole("dialog").count(), 1);
    },
  },
  {
    name: "validar um campo só, como em formulário por etapas, mostra o erro e leva o foco",
    run: async ({ demo }) => {
      const stay = demo.getByRole("button", { name: /^Hospedagem/ });
      await demo.getByRole("button", { name: "Conferir" }).click();
      await expectEqual(
        () =>
          demo
            .getByText("Escolha o período", { exact: true })
            .and(demo.getByRole("alert"))
            .count(),
        1,
      );
      await expectEqual(() => isFocused(stay), true);
      await expectEqual(() => stay.getAttribute("aria-invalid"), "true");
    },
  },
  {
    name: "limpar depois do envio traz o erro de volta",
    run: async ({ page, demo }) => {
      await openLate(page);
      const stay = demo.getByRole("button", { name: /^Hospedagem/ });
      await demo.getByRole("button", { name: "Enviar" }).click();
      await stay.click();
      await page.getByRole("button", { name: / 9 de março/ }).click();
      await page.getByRole("button", { name: /12 de março/ }).click();
      await expectEqual(() => stay.getAttribute("aria-invalid"), "false");
      await stay.click();
      await page.getByRole("button", { name: "Limpar" }).click();
      await expectEqual(() => stay.getAttribute("aria-invalid"), "true");
      await expectEqual(
        () =>
          demo
            .getByRole("alert")
            .filter({ hasText: /^Escolha o período$/ })
            .count(),
        1,
      );
    },
  },
  {
    name: "abrir e fechar clicando fora conta como visita ao campo",
    run: async ({ page, demo }) => {
      const stay = demo.getByRole("button", { name: /^Hospedagem/ });
      await stay.click();
      await page.getByRole("dialog").waitFor();
      await page.mouse.click(2, 2);
      await expectEqual(() => page.getByRole("dialog").count(), 0);
      await expectEqual(() => stay.getAttribute("aria-invalid"), "true");
    },
  },
  {
    name: "restaurar com a lista aberta esquece o primeiro clique",
    run: async ({ page, demo }) => {
      await openLate(page);
      const stay = demo.getByRole("button", { name: /^Hospedagem/ });
      await stay.click();
      await page.getByRole("button", { name: / 9 de março/ }).click();
      await page.getByRole("button", { name: /12 de março/ }).click();
      await stay.click();
      await page.getByRole("button", { name: /20 de março/ }).click();
      // Clique sem ponteiro: a lista continua aberta, como num reset() vindo de uma resposta.
      await demo
        .getByRole("button", { name: "Restaurar", includeHidden: true })
        .evaluate((button: HTMLButtonElement) => button.click());
      await page.getByRole("button", { name: /12 de março/ }).click();
      await expectEqual(() => readOutput(demo), { stay: { from: "", to: "" } });
      await page.getByRole("button", { name: /14 de março/ }).click();
      await expectEqual(() => readOutput(demo), {
        stay: { from: "2026-03-12", to: "2026-03-14" },
      });
    },
  },
];
