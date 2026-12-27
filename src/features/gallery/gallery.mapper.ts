import { REGISTRY_SOURCE, SHADCN_CLI } from "@/constants/registry.constant";
import type { IRegistryItem } from "@/types/registry.interface";

import { CATEGORY_LABELS, TARGET_LABELS } from "./gallery.constant";
import type {
  IGalleryCategory,
  IGalleryItem,
  IGalleryItemInput,
} from "./types/gallery.interface";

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

const withOwnDependencies = ({ item, registryItems }: IGalleryItemInput) => [
  item,
  ...registryItems.filter((candidate) =>
    item.registryDependencies?.includes(toItemReference(candidate)),
  ),
];

function toAgentInstruction(input: IGalleryItemInput) {
  const { item, pageUrl } = input;
  const installedFiles = withOwnDependencies(input).flatMap(({ name, files }) =>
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

Preview e código: ${pageUrl}#${item.name}`;
}

function toGalleryItem(input: IGalleryItemInput): IGalleryItem {
  const { item, sources, demos } = input;
  const demo = demos[`/src/demos/${item.name}.demo.tsx`];
  if (!demo) throw new Error(`Falta a demo de ${item.name}.`);

  return {
    name: item.name,
    description: item.description,
    version: item.meta.version,
    command: toInstallCommand(item),
    instruction: toAgentInstruction(input),
    files: item.files.map((file) => ({
      name: file.path.slice(file.path.lastIndexOf("/") + 1),
      content: sources[`/${file.path}`] || "",
    })),
    Demo: demo.Demo,
  };
}

export function toGalleryCategories(
  inputs: IGalleryItemInput[],
): IGalleryCategory[] {
  const categories = new Map<string, IGalleryCategory>();
  for (const input of inputs) {
    const [id = ""] = input.item.categories;
    const category = categories.get(id) || {
      id,
      label: CATEGORY_LABELS[id] || id,
      items: [],
    };
    category.items.push(toGalleryItem(input));
    categories.set(id, category);
  }
  return [...categories.values()];
}
