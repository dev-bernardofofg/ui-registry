import type { ICsvColumn } from "@/lib/data-table-export-csv.interface";
import { formatDate } from "@/lib/format-br";

import { ORDER_STATUS } from "../data-table/data-table.demo.constant";
import type { IDemoOrder } from "../data-table/data-table.demo.interface";

export const CSV_COLUMNS: ICsvColumn<IDemoOrder>[] = [
  { header: "Pedido", getValue: ({ code }) => code },
  { header: "Cliente", getValue: ({ customer }) => customer },
  { header: "Situação", getValue: ({ status }) => ORDER_STATUS[status].label },
  { header: "Data", getValue: ({ createdAt }) => formatDate(createdAt) },
  { header: "Total", getValue: ({ total }) => total },
];

export const TRICKY_TEXTS = [
  "=1+1",
  "-15,25",
  "-",
  'Loja "Azul"; matriz',
  "Duas\nlinhas",
];
export const TRICKY_COLUMNS: ICsvColumn<string>[] = [
  { header: "Observação", getValue: (text) => text },
];
