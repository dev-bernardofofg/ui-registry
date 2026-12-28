import { useState } from "react";

import { DataTable } from "@/components/data-table/data-table";
import { BulkActions } from "@/components/data-table-selection/bulk-actions";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";

import { createDemoOrders } from "../data-table/data-table.demo.util";
import {
  ANSWER_ACTIONS,
  SELECTABLE_COLUMNS,
} from "./data-table-selection.demo.constant";

const FEW_ORDERS = createDemoOrders().slice(0, 3);
const REVOKED_ID = "order-1001";

export function AnswerSelection() {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isRevoked, setIsRevoked] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="self-start"
        aria-pressed={isRevoked}
        onClick={() => setIsRevoked(!isRevoked)}
      >
        Tirar a permissão da primeira
      </Button>
      <BulkActions
        selectedIds={selectedIds}
        onSelectedIdsChange={setSelectedIds}
        actions={ANSWER_ACTIONS}
      />
      <DataTable
        caption="Pedidos recentes"
        columns={SELECTABLE_COLUMNS}
        data={FEW_ORDERS}
        getRowId={(order) => order.id}
        selectedIds={selectedIds}
        onSelectedIdsChange={setSelectedIds}
        isRowSelectable={({ id }) => !isRevoked || id !== REVOKED_ID}
      />
      <DemoOutput label="Marcados entre os recentes" value={selectedIds} />
    </>
  );
}
