import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

import { createDemoResource } from "./crud-resource.demo.api";
import { ClientsScreen } from "./crud-resource.demo.screen";

export function Demo() {
  const [client] = useState(() => new QueryClient());
  const [clients] = useState(createDemoResource);

  return (
    <QueryClientProvider client={client}>
      <ClientsScreen clients={clients} />
    </QueryClientProvider>
  );
}
