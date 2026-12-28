import { useState } from "react";

import { PaginationBar } from "@/components/pagination-bar/pagination-bar";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";

import {
  DEMO_BAD_SIZE,
  DEMO_OLD_LINK,
  DEMO_PENDING,
  DEMO_STALE_TOTAL,
  DEMO_START,
  DEMO_TOTAL,
} from "./pagination-bar.demo.constant";

export function Demo() {
  const [value, setValue] = useState(DEMO_START);
  const [oldLink, setOldLink] = useState(DEMO_OLD_LINK);
  const [badSize, setBadSize] = useState(DEMO_BAD_SIZE);
  const [pending, setPending] = useState(DEMO_PENDING);
  const [empty, setEmpty] = useState(DEMO_START);

  return (
    <div className="grid gap-4">
      <DemoState title="Interativo: 135 registros">
        <PaginationBar {...value} total={DEMO_TOTAL} onChange={setValue} />
        <DemoOutput value={value} />
      </DemoState>
      <DemoState title="Link antigo: abriu na página 99, com 15 por página">
        <PaginationBar {...oldLink} total={DEMO_TOTAL} onChange={setOldLink} />
        <DemoOutput label="Link antigo" value={oldLink} />
      </DemoState>
      <DemoState title="Link com tamanho que não é número">
        <PaginationBar {...badSize} total={DEMO_TOTAL} onChange={setBadSize} />
        <DemoOutput label="Tamanho inválido" value={badSize} />
      </DemoState>
      <DemoState title="Carregando a página 9, com o total da busca anterior">
        <PaginationBar
          {...pending}
          total={DEMO_STALE_TOTAL}
          isPending
          onChange={setPending}
        />
        <DemoOutput label="Carregando" value={pending} />
      </DemoState>
      <DemoState title="Sem resultado">
        <PaginationBar {...empty} total={0} onChange={setEmpty} />
        <DemoOutput label="Sem resultado" value={empty} />
      </DemoState>
    </div>
  );
}
