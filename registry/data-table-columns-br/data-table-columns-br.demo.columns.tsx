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

import { SALE_STATUS } from "./data-table-columns-br.demo.constant";
import type { IDemoSale } from "./data-table-columns-br.demo.interface";

const helper = createDataTableColumnHelper<IDemoSale>();

export const SALE_COLUMNS = helper.columns([
  helper.accessor("code", { header: "Venda", meta: { pin: "start" } }),
  helper.group({
    id: "customer",
    header: "Cliente",
    columns: helper.columns([
      helper.accessor("customer.name", { header: "Nome" }),
      helper.accessor("customer.document", documentColumn("CPF ou CNPJ")),
    ]),
  }),
  helper.accessor("phone", phoneColumn("Telefone")),
  helper.accessor("quantity", numberColumn("Quantidade")),
  helper.accessor("total", currencyColumn("Total", { unit: "reais" })),
  helper.accessor("feeCents", currencyColumn("Taxa", { unit: "cents" })),
  helper.accessor(
    (sale: IDemoSale) => sale.total - (sale.feeCents || 0) / 100,
    currencyColumn("Líquido", { id: "net", unit: "reais" }),
  ),
  helper.accessor("dueDay", dateColumn("Vencimento")),
  helper.accessor("createdAt", dateTimeColumn("Criada em")),
  helper.accessor("status", statusColumn("Situação", SALE_STATUS)),
]);

// Fora do componente: cell sem regra e id repetido falham ao carregar o arquivo, e não no clique.
export const SALE_CSV_COLUMNS = toCsvColumns(SALE_COLUMNS);
