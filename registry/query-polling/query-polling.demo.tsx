import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

import { PollingCard, SwitchCard } from "./query-polling.demo.card";
import { POLLING_CARDS } from "./query-polling.demo.constant";

export function Demo() {
  const [client] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={client}>
      <div className="grid gap-4 sm:grid-cols-2">
        {POLLING_CARDS.map((card) => (
          <PollingCard key={card.id} {...card} />
        ))}
        <SwitchCard />
      </div>
    </QueryClientProvider>
  );
}
