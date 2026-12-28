import { useState } from "react";

import { ThemeToggle } from "@/components/theme-toggle/theme-toggle";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";

import { PageThemePanel } from "./theme-toggle.demo.panel";

export function Demo() {
  const [isActive, setIsActive] = useState(false);
  const [controlledTheme, setControlledTheme] = useState<string>();

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Interativo: muda o tema desta página">
        {/* O hook aplica o tema ao montar. Só depois do clique, para a página não mudar sozinha. */}
        {isActive ? (
          <PageThemePanel />
        ) : (
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsActive(true)}
          >
            Ligar o tema nesta página
          </Button>
        )}
      </DemoState>
      <DemoState title="Só o botão, com o estado de fora (next-themes)">
        <ThemeToggle
          theme={controlledTheme}
          onThemeChange={setControlledTheme}
          label="Tema do exemplo"
        />
        <DemoOutput label="Recebido" value={controlledTheme} />
      </DemoState>
    </div>
  );
}
