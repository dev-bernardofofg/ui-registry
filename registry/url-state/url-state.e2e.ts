import type { Locator } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, readOutput } from "../../scripts/e2e.util.ts";

const findUrl = (demo: Locator) => demo.getByLabel("Edite a URL à mão");
const readUrl = (demo: Locator) => findUrl(demo).inputValue();
const readValues = (demo: Locator) => readOutput(demo, "Valores lidos");

const UNDEFINED = "[undefined]";
const DEFAULTS = {
  q: "",
  page: 1,
  status: [],
  late: false,
  from: UNDEFINED,
};

export const scenarios: IE2eScenario[] = [
  {
    name: "valor inválido vira o padrão sem derrubar os outros, e false é falso",
    run: async ({ demo }) => {
      await expectEqual(() => readValues(demo), {
        ...DEFAULTS,
        q: "ana",
        status: ["paid"],
      });
      await findUrl(demo).fill("?late=true&page=0&q=007&from=2026-03-10");
      await expectEqual(() => readValues(demo), {
        ...DEFAULTS,
        q: "007",
        late: true,
        from: "2026-03-10",
      });
    },
  },
  {
    name: "o padrão sai da URL, e o parâmetro desconhecido fica",
    width: 375,
    run: async ({ demo }) => {
      await demo.getByRole("button", { name: "Próxima página" }).click();
      await expectEqual(
        () => readUrl(demo),
        "?utm_source=email&q=ana&page=2&status=paid",
      );
      await demo.getByLabel("Só atrasados").click();
      await demo.getByLabel("Enviado").click();
      await expectEqual(
        () => readUrl(demo),
        "?utm_source=email&q=ana&status=paid&status=sent&late=true",
      );
      await demo.getByRole("button", { name: "Limpar filtros" }).click();
      await expectEqual(() => readUrl(demo), "?utm_source=email");
      await expectEqual(() => readValues(demo), DEFAULTS);
    },
  },
];
