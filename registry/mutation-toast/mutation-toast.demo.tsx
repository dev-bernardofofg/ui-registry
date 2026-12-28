import { QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

import { Toaster } from "@/components/ui/sonner";

import { MutationCards } from "./mutation-toast.demo.card";
import { createDemoClient } from "./mutation-toast.demo.constant";

export function Demo() {
  const [client] = useState(createDemoClient);

  return (
    <QueryClientProvider client={client}>
      <MutationCards />
      <Toaster />
    </QueryClientProvider>
  );
}
