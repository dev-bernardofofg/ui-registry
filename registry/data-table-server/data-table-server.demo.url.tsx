import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { DataTableServer } from "@/components/data-table-server/data-table-server";
import {
  toTableSearch,
  toTableState,
} from "@/components/data-table-server/data-table-server.util";
import { SearchInput } from "@/components/search-input/search-input";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { useDemoSearchParams } from "@/demos/use-demo-search-params";
import { useUrlState } from "@/hooks/use-url-state";

import { ORDER_COLUMNS } from "../data-table/data-table.demo.columns";
import {
  FAULT_OPTIONS,
  LINK_PAGES,
  NO_FAULT,
  NOT_FOUND_STATUS,
} from "./data-table-server.demo.constant";
import type { DemoFault } from "./data-table-server.demo.interface";
import { ordersSearchSchema } from "./data-table-server.demo.schema";
import { fetchFaultyOrders, readStatus } from "./data-table-server.demo.util";

export function UrlOrderList() {
  const [search, setSearch] = useUrlState(
    ordersSearchSchema,
    useDemoSearchParams(),
  );
  const [fault, setFault] = useState<DemoFault>(NO_FAULT);
  const state = toTableState(search);
  const query = useQuery({
    queryKey: ["demo-url-orders", state, fault],
    queryFn: ({ signal }) => fetchFaultyOrders({ state, signal, fault }),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <SearchInput
        label="Buscar na URL"
        value={search.search}
        onChange={(text) => setSearch({ search: text })}
      />
      <div className="flex flex-wrap gap-2">
        {FAULT_OPTIONS.map(({ value, label }) => (
          <Button
            key={value}
            type="button"
            size="sm"
            variant="outline"
            aria-pressed={fault === value}
            className="aria-pressed:bg-accent"
            onClick={() => setFault(value)}
          >
            {label}
          </Button>
        ))}
        {LINK_PAGES.map((page) => (
          <Button
            key={page}
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setSearch({ page })}
          >
            Link para a página {page}
          </Button>
        ))}
      </div>
      <DataTableServer
        caption="Pedidos na URL"
        columns={ORDER_COLUMNS}
        rows={query.data?.items}
        rowCount={query.data?.total}
        getRowId={(order) => order.id}
        state={state}
        onStateChange={(next, options) =>
          setSearch(toTableSearch(next), options)
        }
        isPlaceholderData={query.isPlaceholderData}
        isPageNotFound={readStatus(query.error) === NOT_FOUND_STATUS}
        isError={query.isError}
        onRetry={query.refetch}
      />
      <DemoOutput label="Search da página" value={search} />
    </>
  );
}
