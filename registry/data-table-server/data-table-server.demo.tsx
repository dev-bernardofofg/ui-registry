import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

import { DemoState } from "@/demos/demo-state";

import { OrderList } from "./data-table-server.demo.list";

export function Demo() {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <DemoState title="135 pedidos em uma API lenta, de exemplo">
        <OrderList />
      </DemoState>
    </QueryClientProvider>
  );
}
