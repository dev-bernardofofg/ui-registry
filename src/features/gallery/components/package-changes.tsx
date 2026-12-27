import type { IPackageChangesProps } from "../types/gallery.interface";
import { CopyButton } from "./copy-button";
import { InlineCodeText } from "./inline-code-text";
import { TextBlock } from "./text-block";

export function PackageChanges({ item }: IPackageChangesProps) {
  const { dependencies, officialItems, setup } = item.packageChanges;
  const isEmpty = dependencies.length === 0 && officialItems.length === 0;

  return (
    <section
      aria-labelledby="dependencias"
      className="flex flex-col gap-3 text-sm leading-relaxed"
    >
      <h2 id="dependencias" className="text-lg font-semibold tracking-tight">
        O que entra no package.json
      </h2>
      {isEmpty && <p>Nada: o item não tem dependências.</p>}
      {dependencies.length > 0 && (
        <ul className="flex list-disc flex-col gap-1 pl-5">
          {dependencies.map((dependency) => (
            <li key={dependency} className="font-mono">
              {dependency}
            </li>
          ))}
        </ul>
      )}
      {officialItems.length > 0 && (
        <p className="max-w-prose">
          <InlineCodeText
            text={`Entram também as dependências dos componentes do shadcn que o item usa (${officialItems.map((name) => `\`${name}\``).join(", ")}), como \`cn\` e \`radix-ui\`. A CLI as instala mesmo quando o projeto já tem os arquivos.`}
          />
        </p>
      )}
      {setup && (
        <p className="max-w-prose">
          <InlineCodeText
            text={`O item também precisa disto, que a CLI não instala: \`${setup}\`. Troque o npm pelo gerenciador do projeto.`}
          />
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p>Para ver a lista exata sem gravar nada:</p>
        <CopyButton
          text={item.dryRunCommand}
          label="Copiar"
          context="comando que só mostra as mudanças"
        />
      </div>
      <TextBlock
        text={item.dryRunCommand}
        label="Comando que só mostra as mudanças"
        isWrapped
      />
    </section>
  );
}
