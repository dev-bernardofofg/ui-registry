import { Badge } from "@/components/ui/badge";

import type { IGalleryItemProps } from "../types/gallery.interface";
import { CopyButton } from "./copy-button";
import { InlineCodeText } from "./inline-code-text";
import { TextBlock } from "./text-block";

export function GalleryItem({ item }: IGalleryItemProps) {
  const { Demo } = item;

  return (
    <article
      id={item.name}
      aria-labelledby={`${item.name}-title`}
      className="flex min-w-0 flex-col gap-5 border-t pt-6"
    >
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h3
            id={`${item.name}-title`}
            className="font-mono text-lg font-semibold"
          >
            <a
              href={`#${item.name}`}
              className="rounded-sm underline-offset-4 hover:underline"
            >
              {item.name}
            </a>
          </h3>
          <Badge variant="outline">v{item.version}</Badge>
        </div>
        <p className="max-w-prose text-sm leading-relaxed">
          <InlineCodeText text={item.description} />
        </p>
        <CopyButton
          text={item.instruction}
          label="Copiar instrução para o agente"
          context={`sobre ${item.name}`}
          variant="default"
        />
      </header>

      <section aria-label={`Preview de ${item.name}`}>
        <Demo />
      </section>

      <section
        aria-label={`Instalação de ${item.name}`}
        className="flex flex-col gap-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-medium">Comando (Bash)</h4>
          <CopyButton
            text={item.command}
            label="Copiar comando"
            context={`de ${item.name}`}
          />
        </div>
        <TextBlock
          text={item.command}
          label={`Comando de ${item.name}`}
          isWrapped
        />
      </section>

      <section
        aria-label={`Código de ${item.name}`}
        className="flex flex-col gap-2"
      >
        <h4 className="text-sm font-medium">Texto e código</h4>
        <details>
          <summary className="w-fit cursor-pointer rounded-sm py-1 text-sm">
            Instrução para o agente
          </summary>
          <div className="mt-2">
            <TextBlock
              text={item.instruction}
              label={`Instrução de ${item.name}`}
              isWrapped
            />
          </div>
        </details>
        {item.files.map((file) => (
          <details key={file.name}>
            <summary className="w-fit cursor-pointer rounded-sm py-1 font-mono text-sm break-all">
              {file.name}
            </summary>
            <div className="mt-2 flex flex-col items-start gap-2 [&>pre]:w-full">
              <CopyButton
                text={file.content}
                label="Copiar código"
                context={`de ${file.name}`}
              />
              <TextBlock text={file.content} label={`Código de ${file.name}`} />
            </div>
          </details>
        ))}
      </section>
    </article>
  );
}
