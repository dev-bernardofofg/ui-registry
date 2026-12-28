import { useState } from "react";

import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";
import { useSafeStorage } from "@/hooks/use-safe-storage";

import {
  PAGE_SIZE_STEP,
  preferencesStorage,
} from "./safe-storage.demo.constant";

export function Demo() {
  const preferences = useSafeStorage(preferencesStorage);
  const [isSaved, setIsSaved] = useState(true);
  const isCompact = preferences.density === "compact";

  const toggleDensity = () => {
    const density = isCompact ? "comfortable" : "compact";
    setIsSaved(preferencesStorage.set({ ...preferences, density }));
  };

  const increasePageSize = () => {
    const pageSize = preferences.pageSize + PAGE_SIZE_STEP;
    setIsSaved(preferencesStorage.set({ ...preferences, pageSize }));
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Interativo: mude, recarregue a página ou abra outra aba">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            aria-pressed={isCompact}
            onClick={toggleDensity}
          >
            Lista compacta
          </Button>
          <Button type="button" variant="outline" onClick={increasePageSize}>
            Mais 10 por página
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={preferencesStorage.remove}
          >
            Voltar ao padrão
          </Button>
        </div>
        <DemoOutput value={preferences} />
        <p role="status" className="text-sm text-muted-foreground">
          {isSaved
            ? "Guardado neste navegador."
            : "O navegador não deixou guardar. A escolha vale até fechar a página."}
        </p>
      </DemoState>
      <DemoState title="Outro componente lendo a mesma chave">
        <DemoOutput label="Leitura" value={preferences.pageSize} />
      </DemoState>
    </div>
  );
}
