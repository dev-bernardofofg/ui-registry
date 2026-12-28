import { useState } from "react";

import { QueryProvider } from "@/components/query/query-provider";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";
import type { QueryErrorSource } from "@/lib/query-client.interface";

import { MutationCard, QueryCard } from "./query-provider.demo.card";
import { NOT_FOUND, UNAVAILABLE } from "./query-provider.demo.constant";
import type { IErrorEntry } from "./query-provider.demo.interface";

export function Demo() {
  const [errors, setErrors] = useState<IErrorEntry[]>([]);

  // Lê o estado da renderização atual: com a função da primeira, a lista nunca passaria de um erro.
  const handleError = (error: unknown, source: QueryErrorSource) => {
    const { message } = error instanceof Error ? error : new Error("?");
    setErrors([...errors, { id: errors.length + 1, source, message }]);
  };

  return (
    <QueryProvider onError={handleError}>
      <div className="grid gap-4 sm:grid-cols-2">
        <DemoState title="404 falha na hora">
          <QueryCard status={NOT_FOUND} />
        </DemoState>
        <DemoState title="503 tenta mais 2 vezes">
          <QueryCard status={UNAVAILABLE} />
        </DemoState>
        <DemoState title="Mutation com onError próprio">
          <MutationCard />
        </DemoState>
        <DemoState title="Erro global: uma linha por falha">
          <DemoOutput label="Erros" value={errors} />
        </DemoState>
      </div>
    </QueryProvider>
  );
}
