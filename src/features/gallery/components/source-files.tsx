import { use } from "react";

import type { ISourceFilesProps } from "../types/gallery.interface";
import { CopyButton } from "./copy-button";
import { TextBlock } from "./text-block";

export function SourceFiles({ sourceFiles }: ISourceFilesProps) {
  const files = use(sourceFiles);
  if (!files) {
    return (
      <p role="alert" className="text-sm text-destructive">
        Não foi possível carregar o código. Recarregue a página.
      </p>
    );
  }

  return files.map((file) => (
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
  ));
}
