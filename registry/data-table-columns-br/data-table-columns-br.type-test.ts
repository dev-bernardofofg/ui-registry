import type { DataTableColumns } from "@/components/data-table/data-table.interface";
import { createDataTableColumnHelper } from "@/components/data-table/data-table.util";
import {
  currencyColumn,
  dateColumn,
  dateTimeColumn,
  documentColumn,
  numberColumn,
  phoneColumn,
} from "@/components/data-table-columns-br/data-table-columns-br";
import { toCsvColumns } from "@/components/data-table-columns-br/data-table-csv-columns";
import { statusColumn } from "@/components/data-table-columns-br/data-table-status-column";
import { createActionsColumn } from "@/components/data-table-row-actions/data-table-row-actions";
import { createSelectionColumn } from "@/components/data-table-selection/data-table-selection";
import type { ICsvColumn } from "@/lib/data-table-export-csv.interface";

import type { ITypedSale } from "./data-table-columns-br.type-test.interface";

const helper = createDataTableColumnHelper<ITypedSale>();
const STATUSES = {
  paid: { label: "Pago", tone: "success" },
  refunded: { label: "Devolvido", tone: "neutral" },
} as const;

// Ninguém chama: só o tsc lê. Cada @ts-expect-error sem erro embaixo faz o tsc falhar.
export function acceptsRightFields() {
  const columns = helper.columns([
    helper.accessor("total", currencyColumn("Total", { unit: "reais" })),
    helper.accessor("feeCents", currencyColumn("Taxa", { unit: "cents" })),
    helper.accessor("discount", currencyColumn("Desconto", { unit: "reais" })),
    helper.accessor("noAmount", currencyColumn("Nulo", { unit: "reais" })),
    helper.accessor("quantity", numberColumn("Quantidade")),
    helper.accessor("createdAt", dateColumn("Data", { timeZone: "UTC" })),
    helper.accessor("paidAt", dateTimeColumn("Pago em")),
    helper.accessor("noText", dateColumn("Indefinido")),
    helper.accessor("noText", documentColumn("Indefinido")),
    helper.accessor("phone", phoneColumn("Telefone")),
    helper.accessor("status", statusColumn("Situação", STATUSES)),
    helper.accessor("previousStatus", statusColumn("Anterior", STATUSES)),
    helper.accessor("openStatus", statusColumn("Aberto", STATUSES)),
    helper.accessor("address.document", documentColumn("Documento")),
    helper.accessor(
      (sale: ITypedSale) => sale.total - (sale.discount || 0),
      currencyColumn("Líquido", { id: "net", unit: "reais" }),
    ),
    helper.group({
      id: "customer",
      header: "Cliente",
      columns: helper.columns([
        helper.accessor("customer.name", { header: "Nome" }),
        helper.accessor("customer.document", documentColumn("Documento")),
      ]),
    }),
    helper.display({
      id: "notes",
      header: "Notas",
      cell: () => "Ver",
      meta: { csv: false },
    }),
    helper.accessor("isActive", {
      header: "Ativo",
      cell: ({ getValue }) => String(getValue()),
      meta: { csv: (value: boolean) => value },
    }),
  ]);
  const list: DataTableColumns<ITypedSale> = columns;
  const csvColumns: ICsvColumn<ITypedSale>[] = toCsvColumns(columns, {
    hiddenColumnIds: ["net"],
  });
  return { list, csvColumns };
}

export function acceptsActionsAndSelection() {
  const getRowLabel = ({ id }: ITypedSale) => id;
  const selection = createSelectionColumn<ITypedSale>({ getRowLabel });
  const actions = createActionsColumn<ITypedSale>({ getRowLabel, actions: [] });
  const columns = helper.columns([
    helper.accessor("total", currencyColumn("Total", { unit: "reais" })),
    helper.accessor("status", statusColumn("Situação", STATUSES)),
  ]);
  // Como na tela: as ações nascem no componente, e as outras colunas, fora dele.
  const spread = [selection, ...columns, actions];
  const list: DataTableColumns<ITypedSale> = spread;
  const together: DataTableColumns<ITypedSale> = helper.columns([
    selection,
    helper.accessor("total", currencyColumn("Total", { unit: "reais" })),
    actions,
  ]);
  return { list, together, csvColumns: toCsvColumns(spread) };
}

export function rejectsWrongFields() {
  // @ts-expect-error moeda em texto
  helper.accessor("createdAt", currencyColumn("Data", { unit: "reais" }));
  // @ts-expect-error moeda em lista
  helper.accessor("tags", currencyColumn("Etiquetas", { unit: "reais" }));
  // @ts-expect-error número em booleano
  helper.accessor("isActive", numberColumn("Ativo"));
  // @ts-expect-error número em data
  helper.accessor("paidAt", numberColumn("Pago em"));
  // @ts-expect-error data em número
  helper.accessor("total", dateColumn("Total"));
  // @ts-expect-error data e hora em objeto
  helper.accessor("customer", dateTimeColumn("Cliente"));
  // @ts-expect-error documento em número
  helper.accessor("total", documentColumn("Total"));
  // @ts-expect-error telefone em Date
  helper.accessor("paidAt", phoneColumn("Pago em"));
  // @ts-expect-error status em número
  helper.accessor("feeCents", statusColumn("Taxa", STATUSES));
  // @ts-expect-error campo que não existe
  helper.accessor("totl", currencyColumn("Total", { unit: "reais" }));
  helper.accessor(
    (sale: ITypedSale) => sale.customer.name,
    // @ts-expect-error a função devolve texto
    currencyColumn("Cliente", { id: "customer", unit: "reais" }),
  );
}

export function rejectsWrongOptions() {
  // @ts-expect-error falta a unidade
  currencyColumn("Total", {});
  // @ts-expect-error unidade que não existe
  currencyColumn("Total", { unit: "centavos" });
  // @ts-expect-error meta não entra nas opções: levaria embora a regra do arquivo
  currencyColumn("Total", { unit: "reais", meta: { pin: "start" } });
  // @ts-expect-error cell não entra nas opções
  numberColumn("Quantidade", { cell: () => "1" });
  // @ts-expect-error fuso é texto
  dateColumn("Data", { timeZone: 3 });
  helper.accessor("id", {
    header: "Venda",
    // @ts-expect-error a regra do arquivo não devolve lista
    meta: { csv: () => ["1"] },
  });
  // @ts-expect-error meta da coluna pronta tem tipo, e não any
  numberColumn("Quantidade").meta.align satisfies number;
  // @ts-expect-error tom que não existe
  statusColumn("Situação", { paid: { label: "Pago", tone: "green" } });
}
