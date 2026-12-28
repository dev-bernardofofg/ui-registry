import type { Locator, Page } from "playwright-core";

import type { IE2eScenario } from "../../scripts/e2e.interface.ts";
import { expectEqual, findState, readOutput } from "../../scripts/e2e.util.ts";

const findUrl = (demo: Locator) => demo.getByLabel("Edite a URL à mão");
const readUrl = (demo: Locator) => findUrl(demo).inputValue();
const readValues = (demo: Locator) => readOutput(demo, "Valores lidos");

const findList = (demo: Locator) =>
  findState(demo, "useUrlState: a lista muda o endereço desta página");
const readPageSearch = (demo: Locator) => readOutput(demo, "Search da página");
const readAddress = (page: Page) => page.evaluate(() => window.location.search);
const readHistory = (page: Page) => page.evaluate(() => window.history.length);
const goBack = (page: Page) => page.evaluate(() => window.history.back());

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
  {
    name: "useUrlState: página cria registro, busca e filtro substituem, e Voltar anda por página",
    run: async ({ page, demo }) => {
      const list = findList(demo);
      const start = await readHistory(page);
      await list.getByRole("button", { name: "Ir para a página 2" }).click();
      await list.getByRole("button", { name: "Ir para a página 3" }).click();
      await expectEqual(() => readAddress(page), "?page=3");
      await expectEqual(() => readHistory(page), start + 2);

      // Buscar na página 3 volta à 1, sem registro novo.
      const input = list.getByLabel("Buscar pedido");
      await input.fill("ana");
      await expectEqual(() => readAddress(page), "?q=ana");
      await list
        .getByRole("button", { name: "Atrasados", exact: true })
        .click();
      await expectEqual(() => readAddress(page), "?q=ana&late=true");
      await expectEqual(() => readHistory(page), start + 2);

      await goBack(page);
      await expectEqual(() => readAddress(page), "?page=2");
      await expectEqual(() => readPageSearch(demo), { ...DEFAULTS, page: 2 });
      await expectEqual(() => input.inputValue(), "");
      await goBack(page);
      await expectEqual(() => readPageSearch(demo), DEFAULTS);
    },
  },
  {
    name: "useUrlState: recarregar mantém, e a segunda mudança não apaga a primeira",
    width: 375,
    run: async ({ page, demo }) => {
      const list = findList(demo);
      const start = await readHistory(page);
      await list.getByRole("button", { name: "Atrasados e pagos" }).click();
      const expected = { ...DEFAULTS, late: true, status: ["paid"] };
      await expectEqual(() => readPageSearch(demo), expected);
      await expectEqual(() => readAddress(page), "?status=paid&late=true");
      await expectEqual(() => readHistory(page), start);
      await page.reload();
      await expectEqual(() => readPageSearch(demo), expected);
    },
  },
];
