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
    name: "7 dias são 7 datas, e hoje é o de São Paulo, com o navegador em Tóquio",
    timeZone: "Asia/Tokyo",
    run: async ({ page, demo }) => {
      await openLate(page);
      const trigger = demo.getByRole("button", { name: /^Período/ });
      await trigger.click();
      await page.getByRole("button", { name: "Últimos 7 dias" }).click();
      await expectEqual(() => readOutput(demo), {
        from: "2026-03-04",
        to: "2026-03-10",
      });
      await expectEqual(() => readOutput(demo, "Para a API"), {
        from: "2026-03-04T03:00:00.000Z",
        to: "2026-03-11T02:59:59.999Z",
      });
      await expectEqual(
        () => trigger.getAttribute("aria-label"),
        "Período: 04/03/2026 a 10/03/2026",
      );
      await expectEqual(() => isFocused(trigger), true);
      await trigger.click();
      await expectEqual(
        () =>
          page
            .getByRole("button", { name: "Últimos 7 dias" })
            .getAttribute("aria-pressed"),
        "true",
      );
    },
  },
  {
    name: "não fecha nem avisa no primeiro clique, e põe os dias em ordem",
    run: async ({ page, demo }) => {
      await demo.getByRole("button", { name: /^Vendas/ }).click();
      const popover = page.getByRole("dialog", { name: "Vendas" });
      await popover.getByRole("button", { name: /12 de março/ }).click();
      await expectEqual(
        () => popover.getByText("Escolha o último dia").count(),
        1,
      );
      await expectEqual(() => readOutput(demo, "Com limites"), {
        from: "2026-03-05",
        to: "2026-03-10",
      });
      await popover.getByRole("button", { name: / 3 de março/ }).click();
      await expectEqual(() => readOutput(demo, "Com limites"), {
        from: "2026-03-03",
        to: "2026-03-12",
      });
      await expectEqual(() => popover.count(), 0);
    },
  },
  {
    name: "fechar no meio da escolha mantém o período de antes",
    run: async ({ page, demo }) => {
      const trigger = demo.getByRole("button", { name: /^Vendas/ });
      await trigger.click();
      await page.getByRole("button", { name: /12 de março/ }).click();
      await page.keyboard.press("Escape");
      await expectEqual(() => isFocused(trigger), true);
      await expectEqual(() => readOutput(demo, "Com limites"), {
        from: "2026-03-05",
        to: "2026-03-10",
      });
      await trigger.click();
      await expectEqual(
        () =>
          page
            .getByRole("dialog", { name: "Vendas" })
            .getByText("Escolha o primeiro dia")
            .count(),
        1,
      );
    },
  },
  {
    name: "um dia só, pelo teclado",
    run: async ({ page, demo }) => {
      await demo.getByRole("button", { name: /^Vendas/ }).press("Enter");
      const day = page.getByRole("button", { name: / 5 de março/ });
      await expectEqual(() => isFocused(day), true);
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("Enter");
      await page.keyboard.press("Enter");
      await expectEqual(() => readOutput(demo, "Com limites"), {
        from: "2026-03-06",
        to: "2026-03-06",
      });
    },
  },
  {
    name: "limpar devolve vazio",
    run: async ({ page, demo }) => {
      await demo.getByRole("button", { name: /^Vendas/ }).click();
      await page.getByRole("button", { name: "Limpar" }).click();
      await expectEqual(() => readOutput(demo, "Com limites"), {
        from: "",
        to: "",
      });
    },
  },
  {
    name: "aberto no celular, não rola para o lado nem repete id",
    width: 375,
    run: async ({ page, demo }) => {
      await demo.getByRole("button", { name: /^Período/ }).click();
      const popover = page.getByRole("dialog", { name: "Período" });
      await popover.getByRole("button", { name: "Mês passado" }).waitFor();
      await checkView({ page, demo });
      const box = await popover.boundingBox();
      await expectEqual(
        async () => Boolean(box && box.x >= 0 && box.x + box.width <= 375),
        true,
      );
    },
  },
  {
    name: "período pela metade tem como limpar",
    run: async ({ page, demo }) => {
      await demo.getByRole("button", { name: /^Da URL/ }).click();
      await page.getByRole("button", { name: "Limpar" }).click();
      await expectEqual(() => readOutput(demo, "Pela metade"), {
        from: "",
        to: "",
      });
    },
  },
];
