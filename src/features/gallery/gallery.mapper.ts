import {
  GALLERY_URL,
  REGISTRY_SOURCE,
  SHADCN_CLI,
} from "@/constants/registry.constant";
import type { IRegistryItem } from "@/types/registry.interface";

import { CATEGORY_LABELS, TARGET_LABELS } from "./gallery.constant";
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
  const installedFiles = withOwnDependencies(item, registryItems).flatMap(
    ({ name, files }) =>
      files.map((file) => `   - ${toInstalledPath(file.target)} (${name})`),
  );
  const commands = [toInstallCommand(item)];
  if (item.meta.setup) commands.push(item.meta.setup);

  return `Instale o item \`${item.name}\` do ui-registry neste projeto e use-o em vez de escrever do zero.

${item.description}

Requisitos do projeto: ${item.meta.requirements}.

Comando, na raiz do projeto:

${commands.join("\n")}

Regras:
1. Rode no Bash (no Windows, Git Bash). No PowerShell, o \`n\` não chega à CLI.
2. Mantenha o \`yes n |\`: ele responde "não" quando a CLI pergunta se sobrescreve um arquivo do projeto.
3. Nunca use \`--overwrite\`: ele apaga as alterações locais.
4. Não confie no código de saída. Confira se cada arquivo existe, nos caminhos dos aliases do components.json, e se tem a linha \`// ui-registry: <item> v${item.meta.version}\`, com o item entre parênteses:
${installedFiles.join("\n")}
   Linha com outra versão: o projeto já tinha o arquivo, e o \`yes n |\` manteve o antigo. Veja a diferença com \`npx ${SHADCN_CLI} add ${REGISTRY_SOURCE}/<item>#v${item.meta.version} --diff <caminho do arquivo>\` e aplique à mão.
5. Rode o \`tsc\` do projeto.
6. Props e regras de uso: npx ${SHADCN_CLI} view ${toItemReference(item)}

Preview e código: ${GALLERY_URL}${toItemPath(item.name)}`;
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
