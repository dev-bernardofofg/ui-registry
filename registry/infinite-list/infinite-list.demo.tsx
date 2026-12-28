import { QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

import { DemoState } from "@/demos/demo-state";

import {
  EntriesCard,
  ShortCard,
  SmallPagesCard,
} from "./infinite-list.demo.card";
import { createDemoClient } from "./infinite-list.demo.constant";

const LAST_PAGE = 3;

export function Demo() {
  const [client] = useState(createDemoClient);

  return (
    <QueryClientProvider client={client}>
      <div className="grid gap-4 sm:grid-cols-2">
        <DemoState title="Role até o fim: três páginas">
          <EntriesCard id="extrato" lastPage={LAST_PAGE} />
        </DemoState>
        <DemoState title="Erro na página 3">
          <EntriesCard id="erro" lastPage={LAST_PAGE} failingPage={LAST_PAGE} />
        </DemoState>
        <DemoState title="Páginas pequenas">
          <SmallPagesCard />
        </DemoState>
        <DemoState title="Curta: cabe na tela e não dispara sozinha">
          <ShortCard />
        </DemoState>
        <DemoState title="Vazia">
          <EntriesCard id="vazia" lastPage={0} />
        </DemoState>
      </div>
    </QueryClientProvider>
  );
}
