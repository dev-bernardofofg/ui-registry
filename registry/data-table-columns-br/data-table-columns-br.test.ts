import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createDataTableColumnHelper } from "@/components/data-table/data-table.util";
import { DataTableView } from "@/components/data-table/data-table-view";
import { createActionsColumn } from "@/components/data-table-row-actions/data-table-row-actions";
import { createSelectionColumn } from "@/components/data-table-selection/data-table-selection";
import type { IStatusOption } from "@/components/status-badge/status-badge.interface";
import { toCsv } from "@/lib/data-table-export-csv";
import { formatCurrency, formatNumber } from "@/lib/format-br";

import {
  currencyColumn,
  dateColumn,
  dateTimeColumn,
  documentColumn,
  numberColumn,
  phoneColumn,
} from "./data-table-columns-br";
import type { IBrColumn } from "./data-table-columns-br.interface";
import type { ITypedSale } from "./data-table-columns-br.type-test.interface";
import { toCsvColumns } from "./data-table-csv-columns";
import { statusColumn } from "./data-table-status-column";

const NBSP = "\u00a0";
const STATUSES: Record<string, IStatusOption> = {
  paid: { label: "Pago", tone: "success" },
  pending: { label: "Aguardando", tone: "warning" },
};
const SALE: ITypedSale = {
  id: "1",
  total: 10.5,
  feeCents: 1234,
  quantity: 1,
  noAmount: null,
  noText: undefined,
  status: "paid",
  openStatus: "refunded",
  createdAt: "2026-03-10T02:59:00Z",
  paidAt: null,
  isActive: true,
  tags: [],
  customer: { name: "Ana Exemplo", document: "01234567890" },
};

const helper = createDataTableColumnHelper<ITypedSale>();

// Sem tipo, como chega da API: o tsc não protege em execução.
const untyped = (value: unknown) => Object({ value }).value;

const toText = (node: ReactNode) =>
  renderToStaticMarkup(createElement("p", null, node)).replace(/<[^>]*>/g, "");

const readCell = <TValue>(column: IBrColumn<TValue>, value: unknown) =>
  toText(column.cell({ getValue: () => untyped(value) }));

function readCsv<TValue>(column: IBrColumn<TValue>, value: unknown) {
  const [csvColumn] = toCsvColumns(
    helper.columns([helper.accessor(() => untyped(value), column)]),
  );
  return csvColumn?.getValue(SALE);
}

const toRow = (value: unknown) => untyped({ getValue: () => value });

const sortWith = <TValue>(column: IBrColumn<TValue>, values: unknown[]) =>
  [...values].sort((a, b) => column.sortFn(toRow(a), toRow(b), "value"));

const reais = currencyColumn("Reais", { unit: "reais" });
const cents = currencyColumn("Centavos", { unit: "cents" });
const number = numberColumn("Número");
const date = dateColumn("Data");
const dateTime = dateTimeColumn("Data e hora");
const documentBr = documentColumn("Documento");
const phone = phoneColumn("Telefone");
const status = statusColumn("Situação", STATUSES);
const VALUE_COLUMNS = { reais, cents, number };
const DATE_COLUMNS = { date, dateTime };
const TEXT_COLUMNS = { documentBr, phone };

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("moeda e número", () => {
  it.each([
    [1234.5, `R$${NBSP}1.234,50`, 1234.5],
    [1.005, `R$${NBSP}1,01`, 1.01],
    [-1.005, `-R$${NBSP}1,01`, -1.01],
    [-9.489999999999998, `-R$${NBSP}9,49`, -9.49],
    [-0, `R$${NBSP}0,00`, 0],
    [-0.001, `R$${NBSP}0,00`, 0],
    [0, `R$${NBSP}0,00`, 0],
  ])("%s em reais: tela %s, arquivo %s", (value, cell, csv) => {
    expect(readCell(reais, value)).toBe(cell);
    expect(readCsv(reais, value)).toBe(csv);
  });

  it.each([
    [123450, `R$${NBSP}1.234,50`, 1234.5],
    [1, `R$${NBSP}0,01`, 0.01],
    [-990, `-R$${NBSP}9,90`, -9.9],
    // fromCents, do money-br, lançaria com fração.
    [100.5, `R$${NBSP}1,01`, 1.01],
  ])("%s centavos: tela %s, arquivo %s", (value, cell, csv) => {
    expect(readCell(cents, value)).toBe(cell);
    expect(readCsv(cents, value)).toBe(csv);
  });

  it.each([
    [1234567.8915, "1.234.567,892", 1234567.892],
    [0.1 + 0.2, "0,3", 0.3],
    [-0.0001, "0", 0],
    [-12, "-12", -12],
  ])("número %s: tela %s, arquivo %s", (value, cell, csv) => {
    expect(readCell(number, value)).toBe(cell);
    expect(readCsv(number, value)).toBe(csv);
  });

  it("o arquivo arredonda como a tela em 6 mil valores, dos dois lados do zero", () => {
    const amounts = Array.from({ length: 2000 }, (_, position) => {
      const step = position - 1000;
      return [step / 1000 + step / 7, step + 0.005, step / 1000];
    }).flat();
    const wrong = amounts.filter(
      (amount) =>
        formatCurrency(Number(readCsv(reais, amount))) !==
          formatCurrency(amount) ||
        formatNumber(Number(readCsv(number, amount))) !== formatNumber(amount),
    );
    expect(wrong).toEqual([]);
  });

  it("valor enorme não lança", () => {
    for (const value of [1e15, 1e21, Number.MAX_VALUE, Number.MIN_VALUE]) {
      expect(readCell(reais, value)).toContain("R$");
      expect(typeof readCsv(reais, value)).toBe("number");
    }
  });

  it.each(Object.entries(VALUE_COLUMNS))(
    "%s: dado sujo aparece, na tela e no arquivo",
    (_name, column) => {
      for (const [value, text] of [
        ["1234.5", "Inválido: 1234.5"],
        [Number.NaN, "Inválido: NaN"],
        [Number.POSITIVE_INFINITY, "Inválido: Infinity"],
      ]) {
        expect(readCell(column, value)).toBe(text);
        expect(readCsv(column, value)).toBe(text);
      }
    },
  );
});

describe("data", () => {
  it.each(["America/Sao_Paulo", "UTC", "Asia/Tokyo"])(
    "perto da meia-noite, com a máquina em %s",
    (machineTimeZone) => {
      vi.stubEnv("TZ", machineTimeZone);
      const late = "2026-03-10T02:59:00Z";
      for (const value of [late, new Date(late)]) {
        expect(readCell(date, value)).toBe("09/03/2026");
        expect(readCsv(date, value)).toBe("09/03/2026");
        expect(readCell(dateTime, value)).toBe("09/03/2026 23:59");
        expect(readCsv(dateTime, value)).toBe("09/03/2026 23:59");
      }
      expect(readCell(date, "2026-03-10")).toBe("10/03/2026");
      expect(readCsv(dateTime, "2026-03-10")).toBe("10/03/2026");
    },
  );

  it("meia-noite UTC mostra o dia anterior, e timeZone corrige", () => {
    const birthday = "1990-05-20T00:00:00.000Z";
    expect(readCell(date, birthday)).toBe("19/05/1990");
    const utc = dateColumn("Nascimento", { timeZone: "UTC" });
    expect(readCell(utc, birthday)).toBe("20/05/1990");
    expect(readCsv(utc, birthday)).toBe("20/05/1990");
    const tokyo = dateTimeColumn("Tóquio", { timeZone: "Asia/Tokyo" });
    expect(readCell(tokyo, birthday)).toBe("20/05/1990 09:00");
  });

  it("fuso que não existe falha ao criar a coluna, e não na célula", () => {
    expect(() => dateColumn("Data", { timeZone: "Brasil/Recife" })).toThrow(
      RangeError,
    );
    expect(() => dateTimeColumn("Data", { timeZone: "" })).toThrow(RangeError);
  });

  it.each(Object.entries(DATE_COLUMNS))(
    "%s: dado sujo aparece, na tela e no arquivo",
    (_name, column) => {
      for (const [value, text] of [
        ["2026-02-30", "Inválido: 2026-02-30"],
        ["2026-03-10T10:00:00", "Inválido: 2026-03-10T10:00:00"],
        [new Date("x"), "Inválido: Invalid Date"],
        [1767225600000, "Inválido: 1767225600000"],
      ]) {
        expect(readCell(column, value)).toBe(text);
        expect(readCsv(column, value)).toBe(text);
      }
    },
  );
});

describe("documento e telefone", () => {
  it.each([
    ["01234567890", "012.345.678-90"],
    ["012.345.678-90", "012.345.678-90"],
    ["12abc34501de35", "12.ABC.345/01DE-35"],
    // Fora do formato: volta como veio.
    ["1234567890", "1234567890"],
    ["Isento", "Isento"],
  ])("documento %s vira %s", (value, text) => {
    expect(readCell(documentBr, value)).toBe(text);
    expect(readCsv(documentBr, value)).toBe(text);
  });

  it.each([
    ["81900001234", "(81) 90000-1234"],
    ["+51987654321", "+51987654321"],
    ["ramal 12", "ramal 12"],
  ])("telefone %s vira %s", (value, text) => {
    expect(readCell(phone, value)).toBe(text);
    expect(readCsv(phone, value)).toBe(text);
  });

  it.each(Object.entries(TEXT_COLUMNS))(
    "%s: número aparece como inválido, sem completar o zero",
    (_name, column) => {
      expect(readCell(column, 1234567890)).toBe("Inválido: 1234567890");
      expect(readCsv(column, 1234567890)).toBe("Inválido: 1234567890");
    },
  );
});

describe("status", () => {
  it("rótulo do mapa, com ícone", () => {
    expect(readCell(status, "paid")).toBe("Pago");
    expect(readCsv(status, "paid")).toBe("Pago");
    const html = renderToStaticMarkup(
      createElement("p", null, status.cell({ getValue: () => "paid" })),
    );
    expect(html).toContain("<svg");
  });

  it.each(["refunded", "constructor", "toString", "PAID"])(
    "%s: a tela não mostra o código, e o arquivo o leva",
    (code) => {
      expect(readCell(status, code)).toBe("Status desconhecido");
      expect(readCsv(status, code)).toBe(`Status desconhecido: ${code}`);
    },
  );
});

describe("todas as colunas", () => {
  const columns = [
    ...Object.entries(VALUE_COLUMNS),
    ...Object.entries(DATE_COLUMNS),
    ...Object.entries(TEXT_COLUMNS),
    ["status", status] as const,
  ];

  it.each(columns)("%s: vazio é vazio nos dois", (_name, column) => {
    for (const value of [null, undefined, ""]) {
      expect(readCell<unknown>(untyped(column), value)).toBe("");
      expect(readCsv<unknown>(untyped(column), value)).toBe("");
    }
  });

  it.each(columns)("%s: valor de outro tipo não lança", (_name, column) => {
    const values = [
      true,
      0,
      "texto",
      {},
      { toString: 1 },
      { toString: null, valueOf: null },
      Object.create(null),
      [1, 2],
      [Object.create(null)],
      new Date(0),
      new Date("x"),
      Symbol("s"),
      10n,
      () => 1,
    ];
    for (const value of values) {
      expect(readCell<unknown>(untyped(column), value)).not.toBe("");
      expect(readCsv<unknown>(untyped(column), value)).not.toBe("");
      expect(() => sortWith<unknown>(untyped(column), values)).not.toThrow();
    }
  });

  it("opções vão para a coluna, e o que falta não vira undefined", () => {
    expect(Object.keys(number).sort()).toEqual([
      "cell",
      "header",
      "meta",
      "sortFn",
    ]);
    expect(number.meta.align).toBe("end");
    expect(Object.keys(documentBr.meta)).toEqual(["csv"]);
    const column = statusColumn("Situação", STATUSES, {
      id: "state",
      pin: "start",
      enableSorting: false,
    });
    expect(column).toMatchObject({
      id: "state",
      header: "Situação",
      enableSorting: false,
      meta: { pin: "start" },
    });
  });
});

describe("ordem", () => {
  it("data pelo instante, com fusos misturados", () => {
    // 23:00Z, 22:00-03:00 (01:00Z do dia seguinte) e 09:00+09:00 (00:00Z do dia seguinte).
    const values = [
      "2026-03-09T22:00:00-03:00",
      "2026-03-09T23:00:00Z",
      "2026-03-10T09:00:00+09:00",
    ];
    const expected = [values[1], values[2], values[0]];
    expect(sortWith(date, values)).toEqual(expected);
    expect(sortWith(dateTime, values)).toEqual(expected);
  });

  it("documento e telefone sem a máscara", () => {
    const compare = (first: string, second: string) =>
      documentBr.sortFn(toRow(first), toRow(second), "document");
    expect(compare("012.345.678-90", "01234567890")).toBe(0);
    expect(sortWith(documentBr, ["222.222.222-22", "11111111111"])).toEqual([
      "11111111111",
      "222.222.222-22",
    ]);
    expect(sortWith(phone, ["(81) 90000-1234", "11900001234"])).toEqual([
      "11900001234",
      "(81) 90000-1234",
    ]);
  });

  it("status pelo rótulo, e não pelo código", () => {
    // Pela letra do código, paid viria antes de pending.
    expect(sortWith(status, ["novo", "paid", "pending"])).toEqual([
      "pending",
      "paid",
      "novo",
    ]);
  });

  it("valor inválido fica junto dos vazios, sem embaralhar os outros", () => {
    const sorted = sortWith(reais, [3, "-4", -5, null, "2", -3, Number.NaN, 1]);
    expect(sorted.slice(-4)).toEqual([-5, -3, 1, 3]);
    const days = ["2026-03-10", "ontem", "2026-01-01", null];
    expect(sortWith(date, days).slice(-2)).toEqual([
      "2026-01-01",
      "2026-03-10",
    ]);
    expect(sortWith(cents, [100, 20, 3])).toEqual([3, 20, 100]);
  });
});

describe("ordem na tabela", () => {
  const renderCodes = (columnId: string, rows: ITypedSale[], desc: boolean) => {
    const columns = helper.columns([
      helper.accessor("id", { header: "Venda" }),
      helper.accessor("createdAt", dateColumn("Data")),
      helper.accessor("total", currencyColumn("Total", { unit: "reais" })),
      helper.accessor("customer.document", documentColumn("Documento")),
    ]);
    const html = renderToStaticMarkup(
      createElement(DataTableView<ITypedSale>, {
        columns,
        data: rows,
        caption: "Vendas",
        getRowId: ({ id }) => id,
        sort: { id: columnId, desc },
        onSortChange: vi.fn(),
        pagination: { page: 1, pageSize: rows.length },
      }),
    );
    return [...html.matchAll(/<tr[^>]*><td[^>]*>([^<]*)</g)].map(
      ([, code]) => code,
    );
  };
  const toSales = (field: string, values: unknown[]): ITypedSale[] =>
    values.map((value, index) =>
      Object.assign({}, SALE, { id: String(index), [field]: value }),
    );

  it("vazio e inválido ficam juntos nas duas ordens, e empate mantém a lista", () => {
    const dates = toSales("createdAt", [
      "2026-03-10",
      "ontem",
      "2026-01-01",
      null,
      "",
      "2026-02-30",
      undefined,
    ]);
    const blanks = ["1", "3", "4", "5", "6"];
    expect(renderCodes("createdAt", dates, false)).toEqual([
      ...blanks,
      "2",
      "0",
    ]);
    expect(renderCodes("createdAt", dates, true)).toEqual([
      "0",
      "2",
      ...blanks,
    ]);

    const totals = toSales("total", [3, "-4", -5, null, 0, Number.NaN, 1]);
    expect(renderCodes("total", totals, false)).toEqual([
      ...["1", "3", "5"],
      ...["2", "4", "6", "0"],
    ]);
    expect(renderCodes("total", totals, true)).toEqual([
      ...["0", "6", "4", "2"],
      ...["1", "3", "5"],
    ]);
  });

  it("lê a data uma vez por linha, e não a cada comparação", () => {
    const rows = toSales(
      "createdAt",
      Array.from(
        { length: 500 },
        (_, index) =>
          `2026-01-${String(((index * 7) % 28) + 1).padStart(2, "0")}T12:00:00Z`,
      ),
    );
    const parse = vi.spyOn(Date, "parse");
    renderCodes("id", rows, false);
    const drawing = parse.mock.calls.length;
    parse.mockClear();
    renderCodes("createdAt", rows, false);
    const sorting = parse.mock.calls.length - drawing;
    parse.mockRestore();
    // Conferir e converter leem a data mais de uma vez, sempre por linha.
    expect(sorting).toBeLessThanOrEqual(rows.length * 4);
  });
});

describe("toCsvColumns", () => {
  const readRow = (columns: Parameters<typeof toCsvColumns<ITypedSale>>[0]) =>
    toCsv({ rows: [SALE], columns: toCsvColumns(columns) }).split("\r\n");

  it("lê campo, campo aninhado e função, com o grupo no cabeçalho", () => {
    const columns = helper.columns([
      helper.accessor("id", { header: "Venda" }),
      helper.group({
        id: "customer",
        header: "Cliente",
        columns: helper.columns([
          helper.accessor("customer.name", { header: "Nome" }),
          helper.accessor("customer.document", documentColumn("Documento")),
        ]),
      }),
      helper.accessor(
        (sale: ITypedSale) => sale.total - (sale.feeCents || 0) / 100,
        currencyColumn("Líquido", { id: "net", unit: "reais" }),
      ),
      helper.accessor("isActive", { header: "Ativa" }),
    ]);
    expect(readRow(columns)).toEqual([
      "Venda;Cliente - Nome;Cliente - Documento;Líquido;Ativa",
      "1;Ana Exemplo;012.345.678-90;-1,84;Sim",
    ]);
  });

  it("grupo dentro de grupo, e grupo sem cabeçalho", () => {
    const names = helper.columns([
      helper.accessor("customer.name", { header: "Nome" }),
    ]);
    const columns = helper.columns([
      helper.group({
        id: "sale",
        header: "Venda",
        columns: helper.columns([
          helper.group({ id: "who", header: "Cliente", columns: names }),
        ]),
      }),
      helper.group({
        id: "bare",
        columns: helper.columns([helper.accessor("id", { header: "Código" })]),
      }),
    ]);
    expect(readRow(columns)).toEqual([
      "Venda - Cliente - Nome;Código",
      "Ana Exemplo;1",
    ]);
  });

  it("null e campo ausente no meio do caminho saem vazios", () => {
    const [city] = toCsvColumns(
      helper.columns([helper.accessor("address.city", { header: "Cidade" })]),
    );
    expect(city?.getValue(SALE)).toBeUndefined();
    expect(city?.getValue({ ...SALE, address: null })).toBeUndefined();
    expect(city?.getValue({ ...SALE, address: { city: "Recife" } })).toBe(
      "Recife",
    );
  });

  it("ações e seleção ficam fora", () => {
    const getRowLabel = ({ id }: ITypedSale) => id;
    const columns = [
      createSelectionColumn<ITypedSale>({ getRowLabel }),
      ...helper.columns([helper.accessor("id", { header: "Venda" })]),
      createActionsColumn<ITypedSale>({ getRowLabel, actions: [] }),
    ];
    expect(readRow(columns)).toEqual(["Venda", "1"]);
  });

  it("coluna escondida vai no arquivo, salvo em hiddenColumnIds, com o id da tabela", () => {
    const columns = helper.columns([
      helper.accessor("id", { header: "Venda" }),
      helper.accessor("customer.document", documentColumn("Documento")),
      helper.accessor(({ id }: ITypedSale) => id, { header: "Código" }),
    ]);
    const readHeaders = (hiddenColumnIds?: string[]) =>
      toCsvColumns(columns, { hiddenColumnIds }).map(({ header }) => header);
    expect(readHeaders()).toEqual(["Venda", "Documento", "Código"]);
    expect(readHeaders(["customer_document"])).toEqual(["Venda", "Código"]);
    expect(readHeaders(["Código", "id", "coluna-antiga"])).toEqual([
      "Documento",
    ]);
  });

  it("cell próprio com regra usa a regra", () => {
    const columns = helper.columns([
      helper.accessor("isActive", {
        header: "Ativa",
        cell: () => "✔",
        meta: { csv: (isActive: boolean) => isActive },
      }),
    ]);
    expect(readRow(columns)).toEqual(["Ativa", "Sim"]);
  });

  it.each([
    [
      "meta por cima apaga a regra: centavos sairiam 100 vezes maiores",
      helper.accessor("feeCents", {
        ...currencyColumn("Taxa", { unit: "cents" }),
        meta: { pin: "start" },
      }),
      /"Taxa" tem "cell"/,
    ],
    [
      "cell sem regra",
      helper.accessor("id", { header: "Venda", cell: () => "x" }),
      /"Venda" tem "cell"/,
    ],
    [
      "display sem csv: false",
      helper.display({ id: "notes", header: "Notas" }),
      /"Notas" não tem campo/,
    ],
    [
      "cabeçalho em JSX",
      helper.accessor("total", { header: () => "Total" }),
      /"total" precisa de "header" em texto/,
    ],
    [
      "sem cabeçalho",
      helper.accessor("customer.name", {}),
      /"customer_name" precisa de "header" em texto/,
    ],
    [
      "cabeçalho de grupo em JSX",
      helper.group({ id: "group", header: () => "Grupo", columns: [] }),
      /"group" precisa de "header" em texto/,
    ],
    [
      "accessor que usa o índice",
      helper.accessor((_sale: ITypedSale, index: number) => index + 1, {
        header: "Posição",
      }),
      /"Posição" recebe um segundo parâmetro, que a tabela preenche com o índice/,
    ],
  ])("lança ao montar: %s", (_name, column, message) => {
    expect(() => toCsvColumns(helper.columns([column]))).toThrow(message);
  });

  const buyer = helper.accessor(
    (sale: ITypedSale) => sale.customer.document,
    documentColumn("Documento"),
  );
  const seller = helper.accessor(
    (sale: ITypedSale) => sale.id,
    documentColumn("Documento"),
  );

  it.each([
    ["lado a lado", helper.columns([buyer, seller])],
    [
      "em grupos diferentes",
      helper.columns([
        helper.group({
          id: "buyer",
          header: "Cliente",
          columns: helper.columns([buyer]),
        }),
        helper.group({
          id: "seller",
          header: "Vendedor",
          columns: helper.columns([seller]),
        }),
      ]),
    ],
    [
      "com uma delas fora do arquivo",
      helper.columns([
        buyer,
        helper.accessor((sale: ITypedSale) => sale.id, {
          header: "Documento",
          meta: { csv: false },
        }),
      ]),
    ],
    [
      "em grupo fora do arquivo",
      helper.columns([
        buyer,
        helper.group({
          id: "seller",
          header: "Vendedor",
          columns: helper.columns([seller]),
          meta: { csv: false },
        }),
      ]),
    ],
    [
      "id escrito igual ao de um campo aninhado",
      helper.columns([
        helper.accessor("customer.document", documentColumn("Cliente")),
        helper.accessor(
          (sale: ITypedSale) => sale.id,
          documentColumn("Vendedor", { id: "customer_document" }),
        ),
      ]),
    ],
  ])("id repetido lança ao montar: %s", (_name, columns) => {
    const message = /o id "(Documento|customer_document)" está em mais de uma/;
    expect(() => toCsvColumns(columns)).toThrow(message);
    expect(() =>
      toCsvColumns(columns, {
        hiddenColumnIds: ["Documento", "customer_document"],
      }),
    ).toThrow(message);
  });

  it("com id em cada coluna, o mesmo cabeçalho vale em dois grupos", () => {
    const columns = [
      helper.group({
        header: "Cliente",
        columns: helper.columns([
          helper.accessor(
            (sale: ITypedSale) => sale.customer.document,
            documentColumn("Documento", { id: "buyerDocument" }),
          ),
        ]),
      }),
      helper.group({
        header: "Vendedor",
        columns: helper.columns([
          helper.accessor(
            (sale: ITypedSale) => sale.id,
            documentColumn("Documento", { id: "sellerDocument" }),
          ),
        ]),
      }),
    ];
    expect(readRow(columns)).toEqual([
      "Cliente - Documento;Vendedor - Documento",
      "012.345.678-90;1",
    ]);
  });

  it("lança com o nome da coluna em objeto, Date ou lista sem regra", () => {
    const read = (value: unknown) =>
      toCsvColumns(
        helper.columns([
          helper.accessor(() => untyped(value), { header: "Extra" }),
        ]),
      )[0]?.getValue(SALE);
    for (const value of [{}, new Date(0), [1], 10n]) {
      expect(() => read(value)).toThrow(/"Extra" devolveu um valor/);
    }
    expect(read(Number.NaN)).toBe("Inválido: NaN");
    expect(read("texto")).toBe("texto");
    expect(read(false)).toBe(false);
    expect(read(null)).toBeNull();
  });
});
