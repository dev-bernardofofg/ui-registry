import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog/confirm-dialog";
import { DataTable } from "@/components/data-table/data-table";
import { createActionsColumn } from "@/components/data-table-row-actions/data-table-row-actions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";
import { useDialogState } from "@/hooks/use-dialog-state";
import { confirm } from "@/lib/confirm";

import { ORDER_COLUMNS } from "../data-table/data-table.demo.columns";
import type { IDemoOrder } from "../data-table/data-table.demo.interface";
import { createDemoOrders } from "../data-table/data-table.demo.util";

const DEMO_ORDERS = createDemoOrders();

export function Demo() {
  const [orders, setOrders] = useState(DEMO_ORDERS);
  const [events, setEvents] = useState<string[]>([]);
  const editDialog = useDialogState<IDemoOrder>();

  const log = (event: string) => setEvents((current) => [...current, event]);

  const cancelOrder = async (order: IDemoOrder) => {
    const isConfirmed = await confirm({
      title: `Cancelar ${order.code}?`,
      description: "O cliente recebe um aviso.",
      confirmText: "Cancelar pedido",
      cancelText: "Voltar",
      destructive: true,
    });
    if (!isConfirmed) return;
    setOrders((current) =>
      current.map((entry) => {
        if (entry.id !== order.id) return entry;
        return { ...entry, status: "canceled" };
      }),
    );
  };

  const columns = [
    ...ORDER_COLUMNS,
    createActionsColumn<IDemoOrder>({
      getRowLabel: ({ code }) => `pedido ${code}`,
      actions: [
        { label: "Editar", onSelect: editDialog.openWith },
        {
          label: "Duplicar",
          onSelect: ({ code }) => log(`duplicar ${code}`),
          isHidden: ({ status }) => status === "canceled",
        },
        {
          label: "Cancelar pedido",
          destructive: true,
          onSelect: cancelOrder,
          getDisabledReason: ({ status }) => {
            if (status === "canceled") return "Já está cancelado";
            return undefined;
          },
        },
      ],
    }),
  ];

  return (
    <div className="grid gap-4">
      <DemoState title="135 pedidos, com ações por linha">
        <DataTable
          caption="Pedidos"
          columns={columns}
          data={orders}
          getRowId={(order) => order.id}
          pageSize={10}
          onRowClick={({ code }) => log(`abrir ${code}`)}
        />
        <DemoOutput label="O que aconteceu" value={events} />
      </DemoState>
      <Dialog open={editDialog.open} onOpenChange={editDialog.onOpenChange}>
        <DialogContent onCloseAutoFocus={editDialog.onCloseAutoFocus}>
          <DialogHeader>
            <DialogTitle>Editar {editDialog.data?.code}</DialogTitle>
            <DialogDescription>Nada sai do navegador.</DialogDescription>
          </DialogHeader>
          <Input
            key={editDialog.contentKey}
            aria-label="Cliente"
            defaultValue={editDialog.data?.customer}
          />
        </DialogContent>
      </Dialog>
      <ConfirmDialog />
    </div>
  );
}
