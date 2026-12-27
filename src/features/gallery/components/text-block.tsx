import { cn } from "cn";

import type { ITextBlockProps } from "../types/gallery.interface";

export function TextBlock({ text, label, isWrapped }: ITextBlockProps) {
  return (
    <pre
      tabIndex={0}
      role="region"
      aria-label={label}
      className={cn(
        "max-h-96 overflow-auto rounded-md border bg-muted p-3 font-mono text-xs leading-relaxed",
        isWrapped && "break-words whitespace-pre-wrap",
      )}
    >
      <code>{text}</code>
    </pre>
  );
}
