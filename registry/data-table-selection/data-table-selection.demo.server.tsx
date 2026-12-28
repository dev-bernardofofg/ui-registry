import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { DataTableServer } from "@/components/data-table-server/data-table-server";
import { DemoOutput } from "@/demos/demo-output";

import { FIRST_STATE } from "../data-table-server/data-table-server.demo.constant";
import { fetchDemoOrders } from "../data-table-server/data-table-server.demo.util";
import { SELECTABLE_COLUMNS } from "./data-table-selection.demo.constant";

export function ServerSelection() {
  const [state, setState] = useState(FIRST_STATE);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const query = useQuery({
    queryKey: ["demo-selection", state],
    queryFn: ({ signal }) =>
      fetchDemoOrders({ state, signal, shouldFail: false }),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <DataTableServer
        caption="Pedidos da API"
        columns={SELECTABLE_COLUMNS}
        rows={query.data?.items}
        rowCount={query.data?.total}
        getRowId={(order) => order.id}
        state={state}
        onStateChange={setState}
        isPlaceholderData={query.isPlaceholderData}
        isError={query.isError}
        selectedIds={selectedIds}
        onSelectedIdsChange={setSelectedIds}
      />
      <DemoOutput label="Marcados na API" value={selectedIds.length} />
    </>
  );
}
