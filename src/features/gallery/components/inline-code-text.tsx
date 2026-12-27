import type { IInlineCodeTextProps } from "../types/gallery.interface";

export function InlineCodeText({ text }: IInlineCodeTextProps) {
  // Em texto com crases pareadas, os trechos de índice ímpar são código.
  return text.split("`").map((part, index) => {
    if (index % 2 === 0) return part;
    return (
      <code
        key={`${index}-${part}`}
        className="rounded-sm bg-muted px-1 py-0.5 font-mono text-[0.875em] break-words"
      >
        {part}
      </code>
    );
  });
}
