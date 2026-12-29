import { useState } from "react";

import { DataTable } from "@/components/data-table/data-table";
import { toCsvColumns } from "@/components/data-table-columns-br/data-table-csv-columns";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";
import { downloadCsv, toCsv } from "@/lib/data-table-export-csv";

import {
  SALE_COLUMNS,
  SALE_CSV_COLUMNS,
} from "./data-table-columns-br.demo.columns";
import {
  DIRTY_RESPONSE,
  HIDDEN_DOCUMENT,
  NO_HIDDEN_COLUMNS,
  SALES,
} from "./data-table-columns-br.demo.constant";
import type { IDemoSale } from "./data-table-columns-br.demo.interface";

const DIRTY_SALES: IDemoSale[] = JSON.parse(DIRTY_RESPONSE);
const getSaleId = (sale: IDemoSale) => sale.id;

export function Demo() {
  const [hiddenColumnIds, setHiddenColumnIds] = useState(NO_HIDDEN_COLUMNS);
  const isDocumentHidden = hiddenColumnIds === HIDDEN_DOCUMENT;

  return (
    <div className="grid gap-4">
      <DemoState title="Cada tipo de coluna, e o CSV da mesma lista">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              downloadCsv(
                "vendas",
                toCsv({ rows: SALES, columns: SALE_CSV_COLUMNS }),
              )
            }
          >
            Baixar tudo
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              downloadCsv(
                "vendas-visiveis",
                toCsv({
                  rows: SALES,
                  columns: toCsvColumns(SALE_COLUMNS, { hiddenColumnIds }),
                }),
              )
            }
          >
            Baixar colunas visíveis
          </Button>
          <Button
            type="button"
            variant="outline"
            aria-pressed={isDocumentHidden}
            onClick={() =>
              setHiddenColumnIds(
                isDocumentHidden ? NO_HIDDEN_COLUMNS : HIDDEN_DOCUMENT,
              )
            }
          >
            Esconder documento
          </Button>
        </div>
        <DataTable
          caption="Vendas"
          columns={SALE_COLUMNS}
          data={SALES}
          getRowId={getSaleId}
          hiddenColumnIds={hiddenColumnIds}
        />
      </DemoState>
      <DemoState title="Dado sujo da API: aparece, e não derruba a tela">
        <DataTable
          caption="Vendas com dado sujo"
          columns={SALE_COLUMNS}
          data={DIRTY_SALES}
          getRowId={getSaleId}
        />
        <DemoOutput
          label="CSV"
          value={toCsv({ rows: DIRTY_SALES, columns: SALE_CSV_COLUMNS })}
        />
      </DemoState>
    </div>
  );
}
