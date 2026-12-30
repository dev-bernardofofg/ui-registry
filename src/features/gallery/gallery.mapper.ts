import {
  CATEGORY_LABELS,
  DOCS_FILTER,
  GALLERY_URL,
  REGISTRY_SOURCE,
  SHADCN_CLI,
} from "@/constants/registry.constant";
import type { IRegistryItem } from "@/types/registry.interface";

import { SETUP_COMMAND_PREFIX, TARGET_LABELS } from "./gallery.constant";
import type {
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

const toPackageName = (spec: string) => spec.replace(/(?<=.)@.*$/, "");

// Item que instala zod dispensa o comando do campo que ele usa.
function toPendingSetup(chain: IRegistryItem[], dependencies: string[]) {
  const installed = dependencies.map(toPackageName);
  const packages = chain
    .flatMap(({ meta }) => (meta.setup || "").split(" "))
    .filter((word) => word && !SETUP_COMMAND_PREFIX.includes(word))
    .filter((spec) => !installed.includes(toPackageName(spec)));
  if (packages.length === 0) return "";
  return [...SETUP_COMMAND_PREFIX, ...new Set(packages)].join(" ");
}

function toPackageChanges(chain: IRegistryItem[]): IPackageChanges {
  const dependencies = [
    ...new Set(chain.flatMap((entry) => entry.dependencies || [])),
  ];
  const officialItems = chain
    .flatMap((entry) => entry.registryDependencies || [])
    .filter((dependency) => !dependency.startsWith(`${REGISTRY_SOURCE}/`));

  return {
    dependencies,
    officialItems: [...new Set(officialItems)],
    setup: toPendingSetup(chain, dependencies),
  };
}

function toAgentInstruction(chain: IGalleryItemInput["chain"]) {
  const [item] = chain;
  const { version, requirements, notes } = item.meta;
  const files = chain.flatMap((entry) =>
    entry.files.map(
      (file) => `- ${toInstalledPath(file.target)} (${entry.name})`,
    ),
  );

  const { dependencies, officialItems, setup } = toPackageChanges(chain);
  const hasPackages = dependencies.length > 0 || officialItems.length > 0;

  const check = [
    "Confira se o item serve:",
    item.description,
    `Props e regras de uso, no Bash: npx ${SHADCN_CLI} view ${toItemReference(item)} | ${DOCS_FILTER}`,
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
      "Antes de tudo, procure no projeto um componente, hook ou função própria que já faça isto (os componentes de `ui/` do shadcn não contam). Se atende, use o do projeto e pare aqui: não instale nada.",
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
  chain,
  sourceFiles,
  Demo,
}: IGalleryItemInput): IGalleryItem {
  const [item] = chain;
  const [categoryId = ""] = item.categories;
  return {
    name: item.name,
    description: item.description,
    version: item.meta.version,
    categoryLabel: CATEGORY_LABELS[categoryId] || categoryId,
    command: toInstallCommand(item),
    dryRunCommand: toDryRunCommand(item),
    instruction: toAgentInstruction(chain),
    packageChanges: toPackageChanges(chain),
    sourceFiles,
    Demo,
  };
}
