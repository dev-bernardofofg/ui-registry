import { DataTable } from "@/components/data-table/data-table";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";
import { downloadCsv, toCsv } from "@/lib/data-table-export-csv";

import { ORDER_COLUMNS } from "../data-table/data-table.demo.columns";
import { createDemoOrders } from "../data-table/data-table.demo.util";
import {
  CSV_COLUMNS,
  TRICKY_COLUMNS,
  TRICKY_TEXTS,
} from "./data-table-export-csv.demo.constant";

const ORDERS = createDemoOrders();

export function Demo() {
  return (
    <div className="grid gap-4">
      <DemoState title="135 pedidos: o arquivo leva todos, e não só a página">
        <Button
          type="button"
          variant="outline"
          className="self-start"
          onClick={() =>
            downloadCsv(
              "pedidos",
              toCsv({ rows: ORDERS, columns: CSV_COLUMNS }),
            )
          }
        >
          Baixar CSV
        </Button>
        <DataTable
          caption="Pedidos"
          columns={ORDER_COLUMNS}
          data={ORDERS}
          getRowId={(order) => order.id}
          pageSize={10}
        />
      </DemoState>
      <DemoState title="Texto difícil: fórmula, negativo, aspas e quebra de linha">
        <DemoOutput
          label="CSV"
          value={toCsv({ rows: TRICKY_TEXTS, columns: TRICKY_COLUMNS })}
        />
      </DemoState>
    </div>
  );
}
