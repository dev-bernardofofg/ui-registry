import { toOutputText } from "./demo-output.util";
import type { IDemoOutputProps } from "./types/demo.interface";

// Mostra um valor em JSON. No roteiro, readOutput() devolve o mesmo valor.
export function DemoOutput({ value, label = "Valor atual" }: IDemoOutputProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1 text-xs">
      <p className="text-muted-foreground">{label}</p>
      <pre
        data-demo-output={label}
        className="rounded-md bg-muted p-2 font-mono break-words whitespace-pre-wrap"
      >
        {toOutputText(value)}
      </pre>
    </div>
  );
}
