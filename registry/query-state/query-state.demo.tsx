import { QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

import { DemoState } from "@/demos/demo-state";

import {
  ClientsCard,
  EmptyCard,
  LoadingCard,
  PageCard,
  SwitchCard,
} from "./query-state.demo.card";
import { CLIENTS, createDemoClient } from "./query-state.demo.constant";

export function Demo() {
  const [client] = useState(createDemoClient);

  return (
    <QueryClientProvider client={client}>
      <div className="grid gap-4 sm:grid-cols-2">
        <DemoState title="Dados: atualize para ver a falha por cima">
          <ClientsCard id="refresh" answers={[CLIENTS, "erro", CLIENTS]} />
        </DemoState>
        <DemoState title="Erro: tente de novo">
          <ClientsCard id="error" answers={["erro", "erro", CLIENTS]} />
        </DemoState>
        <DemoState title="Vazio">
          <ClientsCard id="empty" answers={[[]]} />
        </DemoState>
        <DemoState title="Vazio com isEmpty e texto próprio">
          <PageCard />
        </DemoState>
        <DemoState title="Dois clientes com erro">
          <SwitchCard />
        </DemoState>
        <DemoState title="Sem tela de vazio nem de carregando">
          <EmptyCard />
        </DemoState>
        <DemoState title="Carregando">
          <LoadingCard />
        </DemoState>
      </div>
    </QueryClientProvider>
  );
}
