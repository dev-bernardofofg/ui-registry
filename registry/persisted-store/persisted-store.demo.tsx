"use client";

import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";

import { CITY_COLUMN } from "./persisted-store.demo.constant";
import {
  increasePageSize,
  resetOrderView,
  toggleCity,
  toggleDensity,
  useOrderViewStore,
  useSaveErrorStore,
} from "./persisted-store.demo.store";

export function Demo() {
  const view = useOrderViewStore();
  const pageSize = useOrderViewStore((state) => state.pageSize);
  const hasError = useSaveErrorStore((state) => state.hasError);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Interativo: mude, recarregue a página ou abra outra aba">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            aria-pressed={view.density === "compact"}
            onClick={toggleDensity}
          >
            Lista compacta
          </Button>
          <Button
            type="button"
            variant="outline"
            aria-pressed={view.hiddenColumns.includes(CITY_COLUMN)}
            onClick={toggleCity}
          >
            Esconder cidade
          </Button>
          <Button type="button" variant="outline" onClick={increasePageSize}>
            Mais 10 por página
          </Button>
          <Button type="button" variant="ghost" onClick={resetOrderView}>
            Voltar ao padrão
          </Button>
        </div>
        <DemoOutput value={view} />
        <p role="status" className="text-sm text-muted-foreground">
          {hasError
            ? "O navegador não deixou guardar. A escolha vale até fechar a página."
            : "Guardado neste navegador."}
        </p>
      </DemoState>
      <DemoState title="Outro componente lendo um campo só">
        <DemoOutput label="Itens por página" value={pageSize} />
      </DemoState>
    </div>
  );
}
