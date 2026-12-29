import { createDataTableColumnHelper } from "@/components/data-table/data-table.util";
import {
  currencyColumn,
  dateColumn,
} from "@/components/data-table-columns-br/data-table-columns-br";
import { statusColumn } from "@/components/data-table-columns-br/data-table-status-column";

import { ORDER_STATUS } from "./data-table.demo.constant";
import type { IDemoDelivery, IDemoOrder } from "./data-table.demo.interface";

const helper = createDataTableColumnHelper<IDemoOrder>();
const deliveryHelper = createDataTableColumnHelper<IDemoDelivery>();

export const ORDER_COLUMNS = helper.columns([
  helper.accessor("code", { header: "Pedido", meta: { pin: "start" } }),
  helper.accessor("customer", { header: "Cliente" }),
  helper.accessor(
    "status",
    statusColumn("Situação", ORDER_STATUS, { enableSorting: false }),
  ),
  helper.accessor("createdAt", dateColumn("Data")),
  helper.accessor("total", currencyColumn("Total", { unit: "reais" })),
]);

export const DELIVERY_COLUMNS = deliveryHelper.columns([
  deliveryHelper.accessor("code", { header: "Entrega" }),
  deliveryHelper.group({
    id: "driver-group",
    header: "Entregador",
    columns: deliveryHelper.columns([
      deliveryHelper.accessor("driver", { header: "Nome" }),
      deliveryHelper.accessor(
        "balance",
        currencyColumn("Saldo", { unit: "reais" }),
      ),
    ]),
  }),
  deliveryHelper.display({
    id: "notes",
    header: "Notas",
    meta: { csv: false },
    cell: () => (
      <details>
        <summary>Ver nota</summary>
        Deixar na portaria.
      </details>
    ),
  }),
]);
