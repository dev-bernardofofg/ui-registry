import type { IDemoStateProps } from "@/features/gallery/types/gallery.interface";

export function DemoState({ title, children }: IDemoStateProps) {
  return (
    <div className="flex min-w-0 flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground">
      <p className="text-xs text-muted-foreground">{title}</p>
      {children}
    </div>
  );
}
