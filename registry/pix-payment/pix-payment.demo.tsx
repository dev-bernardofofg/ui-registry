import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

import { PixCard } from "./pix-payment.demo.card";
import { SCENARIOS } from "./pix-payment.demo.constant";

export function Demo() {
  const [client] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={client}>
      <div className="grid gap-4 sm:grid-cols-2">
        {SCENARIOS.map((scenario) => (
          <PixCard key={scenario.title} scenario={scenario} />
        ))}
      </div>
    </QueryClientProvider>
  );
}
