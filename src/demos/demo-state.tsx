import type { IDemoStateProps } from "./types/demo.interface";

export function DemoState({ title, children }: IDemoStateProps) {
  return (
    <div
      data-demo-state={title}
      className="flex min-w-0 flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground"
    >
      <p className="text-xs text-muted-foreground">{title}</p>
      {children}
    </div>
  );
}
