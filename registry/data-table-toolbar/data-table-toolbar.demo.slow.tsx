import { useState } from "react";

import { DataTableToolbar } from "@/components/data-table-toolbar/data-table-toolbar";
import { fakeRequest } from "@/demos/demo-api.util";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";

import {
  HIDEABLE_COLUMNS,
  SLOW_ROUTE_MS,
} from "./data-table-toolbar.demo.constant";
import { SLOW_ROUTE_TITLE } from "./data-table-toolbar.demo.title";

export function SlowRouteToolbar() {
  const [search, setSearch] = useState("");
  const [searches, setSearches] = useState<string[]>([]);
  const [hiddenColumnIds, setHiddenColumnIds] = useState<string[]>([]);

  const handleSearchChange = async (next: string) => {
    setSearches((current) => [...current, next]);
    setSearch(await fakeRequest({ data: next, delayMs: SLOW_ROUTE_MS }));
  };

  return (
    <DemoState title={SLOW_ROUTE_TITLE}>
      <DataTableToolbar
        searchLabel="Buscar produto"
        search={search}
        onSearchChange={handleSearchChange}
        onClear={() => setSearch("")}
        columns={HIDEABLE_COLUMNS}
        hiddenColumnIds={hiddenColumnIds}
        onHiddenColumnIdsChange={setHiddenColumnIds}
      />
      <DemoOutput label="Buscas pedidas à rota" value={searches} />
      <DemoOutput label="Busca na rota" value={search} />
    </DemoState>
  );
}
