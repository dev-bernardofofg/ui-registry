import { createDataTableColumnHelper } from "@/components/data-table/data-table.util";
import { formatCurrency, formatDate } from "@/lib/format-br";

import { OrderStatusBadge } from "./data-table.demo.constant";
import type { IDemoDelivery, IDemoOrder } from "./data-table.demo.interface";

const helper = createDataTableColumnHelper<IDemoOrder>();
const deliveryHelper = createDataTableColumnHelper<IDemoDelivery>();

export const ORDER_COLUMNS = helper.columns([
  helper.accessor("code", { header: "Pedido", meta: { pin: "start" } }),
  helper.accessor("customer", { header: "Cliente" }),
  helper.accessor("status", {
    header: "Situação",
    enableSorting: false,
    cell: ({ getValue }) => <OrderStatusBadge status={getValue()} />,
  }),
  helper.accessor("createdAt", {
    header: "Data",
    meta: { align: "end" },
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  helper.accessor("total", {
    header: "Total",
    meta: { align: "end" },
    cell: ({ getValue }) => formatCurrency(getValue()),
  }),
]);

export const DELIVERY_COLUMNS = deliveryHelper.columns([
  deliveryHelper.accessor("code", { header: "Entrega" }),
  deliveryHelper.group({
    id: "driver-group",
    header: "Entregador",
    columns: deliveryHelper.columns([
      deliveryHelper.accessor("driver", { header: "Nome" }),
      deliveryHelper.accessor("balance", {
        header: "Saldo",
        meta: { align: "end" },
        cell: ({ getValue }) => formatCurrency(getValue()),
      }),
    ]),
  }),
  deliveryHelper.display({
    id: "notes",
    header: "Notas",
    cell: () => (
      <details>
        <summary>Ver nota</summary>
        Deixar na portaria.
      </details>
    ),
  }),
]);
