import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

import { DemoState } from "@/demos/demo-state";

import { AccountForm } from "./form-query-sync.demo.account";
import { VersionForm } from "./form-query-sync.demo.version";

export function Demo() {
  const [client] = useState(() => new QueryClient());

  return (
    <div className="grid items-start gap-4 sm:grid-cols-2">
      <VersionForm />
      <DemoState title="Com useQuery lento, que também pode falhar">
        <QueryClientProvider client={client}>
          <AccountForm />
        </QueryClientProvider>
      </DemoState>
    </div>
  );
}
