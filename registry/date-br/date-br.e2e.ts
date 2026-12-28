import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, readOutput } from "../../scripts/e2e.util.ts";

const TIME_ZONES = ["America/Sao_Paulo", "UTC", "Asia/Tokyo"];

export const scenarios: IE2eScenario[] = [
  ...TIME_ZONES.map((timeZone): IE2eScenario => ({
    name: `navegador em ${timeZone} dá o mesmo dia`,
    timeZone,
    run: async ({ page, demo }) => {
      await expectEqual(
        () =>
          page.evaluate(() => Intl.DateTimeFormat().resolvedOptions().timeZone),
        timeZone,
      );
      await expectEqual(() => readOutput(demo, "Instante"), {
        instant: "2026-03-11T01:00:00.000Z",
        "toBrDay(instant)": "2026-03-10",
        "toBrDateTime(instant)": "2026-03-10T22:00",
        "formatDate(instant)": "10/03/2026",
      });
      await expectEqual(() => readOutput(demo, "Dia de 23 horas"), {
        "startOfBrDay(day)": "2018-11-04T03:00:00.000Z",
        "toBrDateTime(startOfBrDay(day))": "2018-11-04T01:00",
        "endOfBrDay(day)": "2018-11-05T01:59:59.999Z",
      });
    },
  })),
  {
    name: "de 31/01, um mês depois é o último dia de fevereiro",
    run: async ({ demo }) => {
      await expectEqual(() => readOutput(demo, "A partir do dia"), {
        "addDays(day, 1)": "2026-02-01",
        "addMonths(day, 1)": "2026-02-28",
        "startOfBrDay(day)": "2026-01-31T03:00:00.000Z",
        "endOfBrDay(day)": "2026-02-01T02:59:59.999Z",
      });
      await demo.getByLabel("Dia").fill("2026-02-30");
      await expectEqual(
        () => readOutput(demo, "A partir do dia"),
        "Dia inválido",
      );
    },
  },
];
