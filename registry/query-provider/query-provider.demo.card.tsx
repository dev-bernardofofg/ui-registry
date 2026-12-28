import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { fakeRequest } from "@/demos/demo-api.util";
import { DemoOutput } from "@/demos/demo-output";

import { DEMO_DELAY_MS } from "./query-provider.demo.constant";
import type { IRequestCardProps } from "./query-provider.demo.interface";

const toHttpError = (status: number) =>
  Object.assign(new Error(`Falhou com ${status}`), { status });

export function QueryCard({ status }: IRequestCardProps) {
  const [attempts, setAttempts] = useState(0);
  const query = useQuery({
    queryKey: ["query-provider", status],
    enabled: false,
    // Só na demo: a espera real começa em 1 segundo e dobra a cada tentativa.
    retryDelay: DEMO_DELAY_MS,
    queryFn: () => {
      setAttempts((count) => count + 1);
      return fakeRequest({
        data: null,
        delayMs: DEMO_DELAY_MS,
        error: toHttpError(status),
      });
    },
  });

  return (
    <>
      <Button type="button" variant="outline" onClick={() => query.refetch()}>
        Buscar com erro {status}
      </Button>
      <DemoOutput label={`Chamadas com ${status}`} value={attempts} />
    </>
  );
}

export function MutationCard() {
  const [ownErrors, setOwnErrors] = useState(0);
  const mutation = useMutation({
    mutationFn: () =>
      fakeRequest({
        data: null,
        delayMs: DEMO_DELAY_MS,
        error: new Error("Falhou ao salvar"),
      }),
    onError: () => setOwnErrors((count) => count + 1),
  });

  return (
    <>
      <Button type="button" onClick={() => mutation.mutate()}>
        Salvar com erro
      </Button>
      <DemoOutput label="onError da mutation" value={ownErrors} />
    </>
  );
}
