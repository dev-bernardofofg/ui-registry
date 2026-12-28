import { toast } from "sonner";

import { ThemeToggle } from "@/components/theme-toggle/theme-toggle";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { DemoOutput } from "@/demos/demo-output";
import { useThemeMode } from "@/hooks/use-theme-mode";

export function PageThemePanel() {
  const { theme, setTheme } = useThemeMode();

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <ThemeToggle theme={theme} onThemeChange={setTheme} />
        <Button
          type="button"
          variant="outline"
          onClick={() => toast("Aviso no mesmo tema da página")}
        >
          Mostrar aviso
        </Button>
      </div>
      <DemoOutput value={theme} />
      <Toaster theme={theme} />
    </>
  );
}
