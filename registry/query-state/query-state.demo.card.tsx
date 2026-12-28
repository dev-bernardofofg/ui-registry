import { useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";

import { QueryState } from "@/components/query/query-state";
import { Button } from "@/components/ui/button";
import { fakeRequest } from "@/demos/demo-api.util";

import {
  DEMO_DELAY_MS,
  EMPTY_PAGE,
  readMessage,
} from "./query-state.demo.constant";
import type { IClient, IClientsCardProps } from "./query-state.demo.interface";

export function ClientsCard({ id, answers }: IClientsCardProps) {
  const callsRef = useRef(0);
  const query = useQuery({
    queryKey: ["query-state", id],
    // Sem o signal: o modo estrito do React cancelaria a primeira chamada, e a resposta dela se perderia.
    queryFn: () => {
      const answer = answers[Math.min(callsRef.current, answers.length - 1)];
      callsRef.current += 1;
      let data: IClient[] = [];
      let error: Error | undefined;
      if (answer === "erro") error = new Error(`Falha em ${id}`);
      else if (answer) data = answer;
      return fakeRequest({ data, error, delayMs: DEMO_DELAY_MS });
    },
  });

  return (
    <>
      <QueryState query={query} getErrorMessage={readMessage}>
        {(clients) => (
          <ul className="list-inside list-disc text-sm">
            {clients.map((client) => (
              <li key={client.id}>{client.name}</li>
            ))}
          </ul>
        )}
      </QueryState>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="self-start"
        onClick={() => query.refetch()}
      >
        Atualizar
      </Button>
    </>
  );
}

export function SwitchCard() {
  const [id, setId] = useState("A");
  const query = useQuery({
    queryKey: ["query-state", "switch", id],
    queryFn: () =>
      fakeRequest({
        data: null,
        error: new Error(`Falha do cliente ${id}`),
        delayMs: DEMO_DELAY_MS,
      }),
  });

  return (
    <>
      <div className="flex gap-2">
        {["A", "B"].map((option) => (
          <Button
            key={option}
            type="button"
            size="sm"
            variant="outline"
            aria-pressed={option === id}
            className="aria-pressed:bg-accent"
            onClick={() => setId(option)}
          >
            Cliente {option}
          </Button>
        ))}
      </div>
      <QueryState query={query} getErrorMessage={readMessage}>
        {() => null}
      </QueryState>
    </>
  );
}

export function EmptyCard() {
  const query = useQuery({
    queryKey: ["query-state", "nothing"],
    queryFn: () => fakeRequest({ data: [], delayMs: DEMO_DELAY_MS }),
  });
  return (
    <QueryState query={query} empty={null} loading={null}>
      {() => null}
    </QueryState>
  );
}

export function LoadingCard() {
  const query = useQuery({
    queryKey: ["query-state", "loading"],
    queryFn: () => new Promise<IClient[]>(() => {}),
  });
  return <QueryState query={query}>{() => null}</QueryState>;
}

export function PageCard() {
  const query = useQuery({
    queryKey: ["query-state", "page"],
    queryFn: () => fakeRequest({ data: EMPTY_PAGE, delayMs: DEMO_DELAY_MS }),
  });
  return (
    <QueryState
      query={query}
      isEmpty={(page) => page.items.length === 0}
      empty={<p className="text-sm">Nenhum cliente com este filtro.</p>}
    >
      {(page) => <p className="text-sm">{page.total} clientes</p>}
    </QueryState>
  );
}
