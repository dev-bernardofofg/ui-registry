import {
  GALLERY_URL,
  REGISTRY_SOURCE,
  SHADCN_CLI,
} from "@/constants/registry.constant";
import type { IRegistryItem } from "@/types/registry.interface";

import {
  ADAPTATION_NOTES,
  CATEGORY_LABELS,
  TARGET_LABELS,
} from "./gallery.constant";
import type {
  IGalleryCategory,
  IGalleryItem,
  IGalleryItemInput,
  IPackageChanges,
} from "./types/gallery.interface";
import { toItemPath } from "./utils/gallery-location.util";

const toItemReference = (item: IRegistryItem) =>
  `${REGISTRY_SOURCE}/${item.name}#v${item.meta.version}`;

const toInstallCommand = (item: IRegistryItem) =>
  `yes n | npx ${SHADCN_CLI} add ${toItemReference(item)} --yes`;

const toInstalledPath = (target: string) => {
  for (const [alias, label] of Object.entries(TARGET_LABELS)) {
    if (target.startsWith(alias)) return target.replace(alias, label);
  }
  return target;
};

const toDryRunCommand = (item: IRegistryItem) =>
  `npx ${SHADCN_CLI} add ${toItemReference(item)} --dry-run`;

const toCategoryLabel = (id: string) => CATEGORY_LABELS[id] || id;

const withOwnDependencies = (
  item: IRegistryItem,
  registryItems: IRegistryItem[],
) => [
  item,
  ...registryItems.filter((candidate) =>
    item.registryDependencies?.includes(toItemReference(candidate)),
  ),
];

function toPackageChanges(
  item: IRegistryItem,
  registryItems: IRegistryItem[],
): IPackageChanges {
  const items = withOwnDependencies(item, registryItems);
  const dependencies = items.flatMap((entry) => entry.dependencies || []);
  const officialItems = items
    .flatMap((entry) => entry.registryDependencies || [])
    .filter((dependency) => !dependency.startsWith(`${REGISTRY_SOURCE}/`));

  return {
    dependencies: [...new Set(dependencies)],
    officialItems: [...new Set(officialItems)],
    setup: item.meta.setup || "",
  };
}

function toAgentInstruction(
  item: IRegistryItem,
  registryItems: IRegistryItem[],
) {
  const { version, requirements, setup } = item.meta;
  const files = withOwnDependencies(item, registryItems).flatMap((entry) =>
    entry.files.map(
      (file) => `- ${toInstalledPath(file.target)} (${entry.name})`,
    ),
  );

  const { dependencies, officialItems } = toPackageChanges(item, registryItems);
  const hasPackages = dependencies.length > 0 || officialItems.length > 0;

  const check = [
    "Confira se o item serve:",
    item.description,
    `Props e regras de uso: npx ${SHADCN_CLI} view ${toItemReference(item)}`,
    `Requisitos: ${requirements}.`,
    "Se o projeto não atende a um requisito, pare e avise, sem mudar nada.",
  ];
  const preview = [
    "Veja o que vai entrar, sem gravar nada:",
    toDryRunCommand(item),
  ];
  const install = [
    "Instale na raiz do projeto, pelo Bash (no Windows, Git Bash: no PowerShell o `n` não chega à CLI). O `yes n |` impede a CLI de sobrescrever arquivos do projeto. Nunca use `--overwrite`.",
    toInstallCommand(item),
  ];
  if (hasPackages) {
    check.push(
      "Não atualize zod, React nem Tailwind para atender. Exceção: pacote que o projeto ainda não tem não impede, porque entra na instalação.",
    );
    preview.push(
      "Compare com as versões do `package.json`: a lista não avisa quando troca uma. Se a versão principal de um pacote mudaria, pare e avise.",
    );
    install.unshift(
      "Copie o `package.json` e o lockfile para uma pasta fora do projeto, para poder restaurar depois.",
    );
  }
  if (setup) {
    install.push(
      `Se faltar no projeto, com o gerenciador dele no lugar do npm: ${setup}`,
    );
  }

  const steps = [
    [
      "Antes de tudo, procure campos de formulário e formatadores próprios do projeto (os componentes de `ui/` do shadcn não contam). Se eles atendem, use os do projeto e pare aqui: não instale nada.",
    ],
    check,
    preview,
    install,
    [
      `Não confie no código de saída. Confira se cada arquivo existe, nos caminhos dos aliases do components.json, e se tem a linha \`// ui-registry: <item> v${version}\`, com o item entre parênteses:`,
      ...files,
      `Outra versão na linha: o projeto já tinha o arquivo. Compare com \`npx ${SHADCN_CLI} add ${REGISTRY_SOURCE}/<item>#v${version} --diff <caminho do arquivo>\` e aplique à mão.`,
    ],
  ];
  if (hasPackages) {
    steps.push([
      "Compare o `package.json` com a cópia: a CLI instala e atualiza dependências mesmo quando recusa o arquivo. Se o projeto já tinha os componentes de `ui/` e as dependências do item, restaure o `package.json` e o lockfile a partir da cópia e reinstale com o gerenciador do projeto. Não use `git checkout`, `git restore` nem `git stash`: eles apagam alteração local.",
    ]);
  }
  const notes = ADAPTATION_NOTES[item.name];
  if (notes) steps.push(["Ao adaptar:", ...notes.map((note) => `- ${note}`)]);
  steps.push([
    "Rode o formatador do projeto nos arquivos novos e depois o `tsc`.",
  ]);

  const text = steps
    .map((lines, index) => `${index + 1}. ${lines.join("\n   ")}`)
    .join("\n");

  return `Use o item \`${item.name}\` do ui-registry neste projeto. Siga os passos em ordem.

${text}

Preview (para pessoas): ${GALLERY_URL}${toItemPath(item.name)}`;
}

export function toGalleryItem({
  item,
  registryItems,
  sourceFiles,
  Demo,
}: IGalleryItemInput): IGalleryItem {
  const [categoryId = ""] = item.categories;
  return {
    name: item.name,
    description: item.description,
    version: item.meta.version,
    categoryLabel: toCategoryLabel(categoryId),
    command: toInstallCommand(item),
    dryRunCommand: toDryRunCommand(item),
    instruction: toAgentInstruction(item, registryItems),
    packageChanges: toPackageChanges(item, registryItems),
    sourceFiles,
    Demo,
  };
}

export function toGalleryCategories(items: IRegistryItem[]) {
  const categories = new Map<string, IGalleryCategory>();
  for (const { name, description, categories: ids } of items) {
    const [id = ""] = ids;
    const category = categories.get(id) || {
      id,
      label: toCategoryLabel(id),
      items: [],
    };
    category.items.push({ name, description });
    categories.set(id, category);
  }
  return [...categories.values()];
}
