import { Suspense, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { INDEX_PATH } from "@/constants/registry.constant";

import type { IGalleryItemProps } from "../types/gallery.interface";
import { readGalleryItem } from "../utils/gallery-catalog.util";
import { CopyButton } from "./copy-button";
import { InlineCodeText } from "./inline-code-text";
import { PackageChanges } from "./package-changes";
import { SourceFiles } from "./source-files";
import { TextBlock } from "./text-block";

export function GalleryItem({ name }: IGalleryItemProps) {
  const [item] = useState(() => readGalleryItem(name));
  const { Demo } = item;

  return (
    <article className="flex min-w-0 flex-col gap-10">
      <header className="flex flex-col items-start gap-3">
        <a
          href={INDEX_PATH}
          className="rounded-sm text-sm underline underline-offset-4"
        >
          Todos os itens
        </a>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-mono text-2xl font-semibold tracking-tight">
            {item.name}
          </h1>
          <Badge variant="outline">v{item.version}</Badge>
          <Badge variant="secondary">{item.categoryLabel}</Badge>
        </div>
        <p className="max-w-prose text-sm leading-relaxed">
          <InlineCodeText text={item.description} />
        </p>
        <CopyButton
          text={item.instruction}
          label="Copiar instrução para o agente"
          variant="default"
        />
      </header>

      <section aria-labelledby="preview" className="flex flex-col gap-3">
        <h2 id="preview" className="text-lg font-semibold tracking-tight">
          Preview
        </h2>
        <Suspense
          fallback={
            <p role="status" className="text-sm text-muted-foreground">
              Carregando preview...
            </p>
          }
        >
          <Demo />
        </Suspense>
      </section>

      <section aria-labelledby="comando" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="comando" className="text-lg font-semibold tracking-tight">
            Comando (Bash)
          </h2>
          <CopyButton text={item.command} label="Copiar comando" />
        </div>
        <TextBlock
          text={item.command}
          label={`Comando de ${item.name}`}
          isWrapped
        />
      </section>

      <PackageChanges item={item} />

      <section aria-labelledby="codigo" className="flex flex-col gap-2">
        <h2 id="codigo" className="text-lg font-semibold tracking-tight">
          Texto e código
        </h2>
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
        <Suspense
          fallback={
            <p role="status" className="text-sm text-muted-foreground">
              Carregando código...
            </p>
          }
        >
          <SourceFiles sourceFiles={item.sourceFiles} />
        </Suspense>
      </section>
    </article>
  );
}
