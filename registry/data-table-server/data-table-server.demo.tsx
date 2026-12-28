import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

import { DemoState } from "@/demos/demo-state";

import { OrderList } from "./data-table-server.demo.list";
import { UrlOrderList } from "./data-table-server.demo.url";

export function Demo() {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <div className="grid gap-4">
        <DemoState title="135 pedidos em uma API lenta, de exemplo">
          <OrderList />
        </DemoState>
        <DemoState title="A mesma lista, com o estado na URL">
          <UrlOrderList />
        </DemoState>
      </div>
    </QueryClientProvider>
  );
}
