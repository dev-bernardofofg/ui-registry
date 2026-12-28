import { useState } from "react";

import { DataTable } from "@/components/data-table/data-table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fakeRequest } from "@/demos/demo-api.util";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";

import { DELIVERY_COLUMNS, ORDER_COLUMNS } from "./data-table.demo.columns";
import {
  DELIVERIES,
  DEMO_PAGE_SIZE,
  RETRY_DELAY_MS,
} from "./data-table.demo.constant";
import type { IDemoOrder } from "./data-table.demo.interface";
import { createDemoOrders } from "./data-table.demo.util";

const ORDERS = createDemoOrders();
const FEW_ORDERS = ORDERS.slice(0, 3);
const getOrderId = (order: IDemoOrder) => order.id;

export function Demo() {
  const [search, setSearch] = useState("");
  const [openedCode, setOpenedCode] = useState("");
  const [openedDelivery, setOpenedDelivery] = useState("");
  const [retriedOrders, setRetriedOrders] = useState<IDemoOrder[]>();
  const [isRetrying, setIsRetrying] = useState(false);

  const term = search.trim().toLowerCase();
  const orders = ORDERS.filter(({ customer, code }) =>
    `${customer} ${code}`.toLowerCase().includes(term),
  );

  const retry = async () => {
    setIsRetrying(true);
    setRetriedOrders(
      await fakeRequest({ data: FEW_ORDERS, delayMs: RETRY_DELAY_MS }),
    );
    setIsRetrying(false);
  };

  return (
    <div className="grid gap-4">
      <DemoState title="Interativo: 135 pedidos">
        <div className="flex flex-col gap-2">
          <Label htmlFor="data-table-search">Cliente ou pedido</Label>
          <Input
            id="data-table-search"
            className="max-w-sm"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <DataTable
          caption="Pedidos"
          columns={ORDER_COLUMNS}
          data={orders}
          getRowId={getOrderId}
          pageSize={DEMO_PAGE_SIZE}
          pageResetKey={term}
          onRowClick={({ code }) => setOpenedCode(code)}
        />
        <DemoOutput label="Linha aberta" value={openedCode} />
      </DemoState>
      <DemoState title="Campo vazio em parte das linhas e cabeçalho agrupado">
        <DataTable
          caption="Entregas"
          columns={DELIVERY_COLUMNS}
          data={DELIVERIES}
          getRowId={({ code }) => code}
          onRowClick={({ code }) => setOpenedDelivery(code)}
        />
        <DemoOutput label="Entrega aberta" value={openedDelivery} />
      </DemoState>
      <DemoState title="Carregando">
        <DataTable
          caption="Pedidos carregando"
          columns={ORDER_COLUMNS}
          data={undefined}
          getRowId={getOrderId}
          pageSize={3}
          isLoading
        />
      </DemoState>
      <DemoState title="Vazio">
        <DataTable
          caption="Pedidos sem resultado"
          columns={ORDER_COLUMNS}
          data={[]}
          getRowId={getOrderId}
          emptyText="Nenhum pedido neste período."
        />
      </DemoState>
      <DemoState title="Erro sem dado: tente de novo">
        <DataTable
          caption="Pedidos com erro"
          columns={ORDER_COLUMNS}
          data={retriedOrders}
          getRowId={getOrderId}
          isLoading={isRetrying}
          isError={!retriedOrders && !isRetrying}
          onRetry={retry}
        />
      </DemoState>
      <DemoState title="Erro ao atualizar: as linhas ficam">
        <DataTable
          caption="Pedidos desatualizados"
          columns={ORDER_COLUMNS}
          data={FEW_ORDERS}
          getRowId={getOrderId}
          isError
        />
      </DemoState>
    </div>
  );
}
