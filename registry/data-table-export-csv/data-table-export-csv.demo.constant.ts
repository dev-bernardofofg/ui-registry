import { toCsvColumns } from "@/components/data-table-columns-br/data-table-csv-columns";
import type { ICsvColumn } from "@/lib/data-table-export-csv.interface";

import { ORDER_COLUMNS } from "../data-table/data-table.demo.columns";

export const CSV_COLUMNS = toCsvColumns(ORDER_COLUMNS);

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
