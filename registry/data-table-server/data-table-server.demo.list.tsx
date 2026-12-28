import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { DataTableServer } from "@/components/data-table-server/data-table-server";
import { patchTableState } from "@/components/data-table-server/data-table-server.util";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DemoOutput } from "@/demos/demo-output";

import { ORDER_COLUMNS } from "../data-table/data-table.demo.columns";
import { FAILING_PAGE, FIRST_STATE } from "./data-table-server.demo.constant";
import { fetchDemoOrders } from "./data-table-server.demo.util";

export function OrderList() {
  const [state, setState] = useState(FIRST_STATE);
  const [isPageFailing, setIsPageFailing] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const shouldFail =
    isOffline || (isPageFailing && state.page === FAILING_PAGE);
  const query = useQuery({
    queryKey: ["demo-orders", state, shouldFail],
    queryFn: ({ signal }) => fetchDemoOrders({ state, signal, shouldFail }),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor="server-search">Cliente</Label>
          <Input
            id="server-search"
            value={state.search}
            onChange={(event) =>
              setState(patchTableState(state, { search: event.target.value }))
            }
          />
        </div>
        <Button
          type="button"
          variant="outline"
          aria-pressed={isPageFailing}
          onClick={() => setIsPageFailing(!isPageFailing)}
        >
          Página 3 com falha
        </Button>
        <Button
          type="button"
          variant="outline"
          aria-pressed={isOffline}
          onClick={() => setIsOffline(!isOffline)}
        >
          API fora do ar
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setState({ ...state, page: 99 })}
        >
          Abrir a página 99
        </Button>
      </div>
      <DataTableServer
        caption="Pedidos"
        columns={ORDER_COLUMNS}
        rows={query.data?.items}
        rowCount={query.data?.total}
        getRowId={(order) => order.id}
        state={state}
        onStateChange={setState}
        isPlaceholderData={query.isPlaceholderData}
        isError={query.isError}
        onRetry={query.refetch}
      />
      <DemoOutput label="Enviado à API" value={state} />
    </>
  );
}
