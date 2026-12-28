import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog/confirm-dialog";
import { DataTable } from "@/components/data-table/data-table";
import { BulkActions } from "@/components/data-table-selection/bulk-actions";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";

import { createDemoOrders } from "../data-table/data-table.demo.util";
import { AnswerSelection } from "./data-table-selection.demo.answers";
import {
  DEMO_ACTIONS,
  SELECTABLE_COLUMNS,
} from "./data-table-selection.demo.constant";
import { ServerSelection } from "./data-table-selection.demo.server";

const ORDERS = createDemoOrders();

export function Demo() {
  const [queryClient] = useState(() => new QueryClient());
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [openedCode, setOpenedCode] = useState("");

  return (
    <div className="grid gap-4">
      <DemoState title="Marcar, trocar de página e agir em massa">
        <BulkActions
          selectedIds={selectedIds}
          onSelectedIdsChange={setSelectedIds}
          actions={DEMO_ACTIONS}
        />
        <DataTable
          caption="Pedidos"
          columns={SELECTABLE_COLUMNS}
          data={ORDERS}
          getRowId={(order) => order.id}
          pageSize={10}
          selectedIds={selectedIds}
          onSelectedIdsChange={setSelectedIds}
          isRowSelectable={(order) => order.status !== "canceled"}
          onRowClick={({ code }) => setOpenedCode(code)}
        />
        <DemoOutput label="Marcados" value={selectedIds} />
        <DemoOutput label="Linha aberta" value={openedCode} />
      </DemoState>
      <DemoState title="Resposta null, redirect() e permissão que muda">
        <AnswerSelection />
      </DemoState>
      <DemoState title="Com a página vindo da API">
        <QueryClientProvider client={queryClient}>
          <ServerSelection />
        </QueryClientProvider>
      </DemoState>
      <ConfirmDialog />
    </div>
  );
}
