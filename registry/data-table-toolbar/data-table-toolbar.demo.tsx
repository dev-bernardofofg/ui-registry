import { useState } from "react";

import { DataTable } from "@/components/data-table/data-table";
import { DataTableToolbar } from "@/components/data-table-toolbar/data-table-toolbar";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";
import { useSafeStorage } from "@/hooks/use-safe-storage";

import { ORDER_COLUMNS } from "../data-table/data-table.demo.columns";
import { createDemoOrders } from "../data-table/data-table.demo.util";
import {
  HIDEABLE_COLUMNS,
  hiddenColumnsStorage,
  NO_FILTER,
  STATUS_OPTIONS,
} from "./data-table-toolbar.demo.constant";
import { SlowRouteToolbar } from "./data-table-toolbar.demo.slow";
import { TABLE_TITLE } from "./data-table-toolbar.demo.title";

const ORDERS = createDemoOrders();

export function Demo() {
  const [filter, setFilter] = useState(NO_FILTER);
  const [searches, setSearches] = useState<string[]>([]);
  const hiddenColumnIds = useSafeStorage(hiddenColumnsStorage);

  const orders = ORDERS.filter(
    ({ customer, status }) =>
      customer.toLowerCase().includes(filter.search.toLowerCase()) &&
      (!filter.status || status === filter.status),
  );

  return (
    <div className="grid gap-4">
      <DemoState title={TABLE_TITLE}>
        <DataTableToolbar
          searchLabel="Buscar cliente"
          search={filter.search}
          onSearchChange={(search) => {
            setFilter({ ...filter, search });
            setSearches([...searches, search]);
          }}
          filters={[
            {
              label: "Situação",
              value: filter.status,
              options: STATUS_OPTIONS,
              onChange: (status) => setFilter({ ...filter, status }),
            },
          ]}
          onClear={() => setFilter(NO_FILTER)}
          columns={HIDEABLE_COLUMNS}
          hiddenColumnIds={hiddenColumnIds}
          onHiddenColumnIdsChange={hiddenColumnsStorage.set}
        />
        <DataTable
          caption="Pedidos"
          columns={ORDER_COLUMNS}
          data={orders}
          getRowId={(order) => order.id}
          pageSize={10}
          pageResetKey={JSON.stringify(filter)}
          hiddenColumnIds={hiddenColumnIds}
        />
        <DemoOutput label="Buscas enviadas" value={searches} />
      </DemoState>
      <SlowRouteToolbar />
    </div>
  );
}
