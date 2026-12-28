import {
  CATEGORY_LABELS,
  REGISTRY_SOURCE,
} from "../src/constants/registry.constant.ts";
import type {
  IRegistry,
  IRegistryFile,
  IRegistryItem,
} from "../src/types/registry.interface.ts";
import {
  CLIENT_DIRECTIVE_PATTERN,
  IMPORT_END_PATTERN,
  ITEM_PACKAGE_RANGES,
  OWN_DEPENDENCY_PREFIX,
  README_TABLE_PATTERN,
  REGISTRY_DIRECTORY,
  REGISTRY_SCHEMA,
  SOURCE_TAG_PATTERN,
  TARGET_FILE_TYPES,
  TOP_LEVEL_GAP_PATTERN,
  VERSION_HEADER_PATTERN,
} from "./registry.constant.ts";
import type { ItemSource } from "./registry.interface.ts";

export const toVersionHeader = (name: string, version: string) =>
  `// ui-registry: ${name} v${version}`;

// Nome de cenário e de projeto tem espaço, parêntese e barra.
export const toFileName = (text: string) =>
  text.replaceAll(/[^\p{L}\p{N}]+/gu, "-").toLowerCase();

export const toJson = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;

// "@components/form/x.tsx" é "@/components/form/x" no import.
export const toImportPath = (target: string) =>
  target.replace(/^@/, "@/").replace(/\.tsx?$/, "");

function toRegistryFile(item: ItemSource, target: string): IRegistryFile {
  const [alias = ""] = target.split("/");
  const fileName = target.slice(target.lastIndexOf("/") + 1);
  return {
    path: `${REGISTRY_DIRECTORY}/${item.name}/${fileName}`,
    type: TARGET_FILE_TYPES[`${alias}/`] || "",
    target,
  };
}

export function toPackageSpec(name: string) {
  const range = ITEM_PACKAGE_RANGES[name];
  if (!range) return name;
  return `${name}@${range}`;
}

function toDependencyAddress(dependency: string, version: string) {
  if (!dependency.startsWith(OWN_DEPENDENCY_PREFIX)) return dependency;
  const name = dependency.slice(OWN_DEPENDENCY_PREFIX.length);
  return `${REGISTRY_SOURCE}/${name}#v${version}`;
}

export function toRegistryItem(
  source: ItemSource,
  version: string,
): IRegistryItem {
  return {
    name: source.name,
    type: source.type,
    title: source.title,
    description: source.description,
    dependencies: source.dependencies?.map(toPackageSpec),
    registryDependencies: source.registryDependencies?.map((dependency) =>
      toDependencyAddress(dependency, version),
    ),
    files: source.files.map((target) => toRegistryFile(source, target)),
    docs: source.docs.join("\n\n"),
    categories: source.categories,
    meta: { version, ...source.meta },
  };
}

function compareItems(first: IRegistryItem, second: IRegistryItem) {
  const categories = Object.keys(CATEGORY_LABELS);
  const [firstCategory = ""] = first.categories;
  const [secondCategory = ""] = second.categories;
  return (
    categories.indexOf(firstCategory) - categories.indexOf(secondCategory) ||
    first.name.localeCompare(second.name)
  );
}

export const toRegistry = (
  sources: ItemSource[],
  version: string,
): IRegistry => ({
  $schema: REGISTRY_SCHEMA,
  name: "ui-registry",
  homepage: `https://github.com/${REGISTRY_SOURCE}`,
  items: sources
    .map((source) => toRegistryItem(source, version))
    .sort(compareItems),
});

// Um alias por arquivo, sem curinga: com ele, o tsc aceitaria importar demo e teste pelo caminho do item.
export function toPathsConfig({ items }: IRegistry) {
  const paths: Record<string, string[]> = {};
  for (const { path, target } of items.flatMap(({ files }) => files)) {
    paths[toImportPath(target)] = [`./${path}`];
  }
  paths["@/*"] = ["./src/*"];
  return { compilerOptions: { paths } };
}

function toReadmeTable({ items }: IRegistry) {
  const sections: string[] = [];
  for (const [id, label] of Object.entries(CATEGORY_LABELS)) {
    const rows = items
      .filter(({ categories }) => categories.includes(id))
      .map(({ name, meta }) => `| \`${name}\` | ${meta.useWhen} |`);
    if (rows.length === 0) continue;
    sections.push(
      [`### ${label}`, "", "| Item | Usar quando |", "|---|---|", ...rows].join(
        "\n",
      ),
    );
  }
  return sections.join("\n\n");
}

export const toReadme = (
  readme: string,
  registry: IRegistry,
  version: string,
) =>
  // Função no replace: em texto, "$&" viraria comando.
  readme
    .replace(
      README_TABLE_PATTERN,
      (_match, start, end) =>
        `${start}\n\n${toReadmeTable(registry)}\n\n${end}`,
    )
    .replace(SOURCE_TAG_PATTERN, (_match, source) => `${source}#v${version}`);

// A CLI apaga comentário na primeira linha, e o arquivo chegaria sem versão: a linha vem depois
// de "use client", dos imports ou da primeira declaração.
export function toVersionedSource(content: string, header: string): string {
  const current = VERSION_HEADER_PATTERN.exec(content);
  if (current && current.index > 0) {
    return content.replace(VERSION_HEADER_PATTERN, () => header);
  }
  if (current) {
    return toVersionedSource(
      content.slice(current[0].length).trimStart(),
      header,
    );
  }
  if (CLIENT_DIRECTIVE_PATTERN.test(content)) {
    return content.replace(
      CLIENT_DIRECTIVE_PATTERN,
      (directive) => `${directive}\n${header}`,
    );
  }

  const lastImport = [...content.matchAll(IMPORT_END_PATTERN)].at(-1);
  if (lastImport) {
    const end = lastImport.index + lastImport[0].length;
    return `${content.slice(0, end)}\n${header}${content.slice(end)}`;
  }
  const gap = TOP_LEVEL_GAP_PATTERN.exec(content);
  if (!gap) return `${content.trimEnd()}\n\n${header}\n`;
  const end = gap.index + gap[0].length;
  return `${content.slice(0, end)}${header}\n${content.slice(end)}`;
}
