import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";

import {
  SHADCN_CLI,
  REGISTRY_SOURCE,
} from "../src/constants/registry.constant.ts";
import type { IRegistryItem } from "../src/types/registry.interface.ts";
import {
  DEMOS_DIRECTORY,
  DESCRIPTION_PREFIX,
  SHADCN_CLI_PATTERN,
  SOURCE_REFERENCE_PATTERN,
  TAG_PLACEHOLDER,
  VERSION_HEADER_PATTERN,
} from "./registry.constant.ts";
import type { IRegistrySources } from "./registry.interface.ts";

export async function readRegistrySources(): Promise<IRegistrySources> {
  const [registry, packageJson, readme] = await Promise.all([
    readFile("registry.json", "utf8"),
    readFile("package.json", "utf8"),
    readFile("README.md", "utf8"),
  ]);
  return {
    registry: JSON.parse(registry),
    packageJson: JSON.parse(packageJson),
    readme,
  };
}

export const toVersionHeader = (name: string, version: string) =>
  `// ui-registry: ${name} v${version}`;

function findDependencyErrors(
  item: IRegistryItem,
  itemNames: string[],
  tag: string,
) {
  const errors: string[] = [];
  for (const dependency of item.registryDependencies || []) {
    // `registry validate` aceita o nome solto, mas a CLI o procura no registry oficial e falha.
    if (itemNames.includes(dependency)) {
      errors.push(
        `${item.name}: dependência própria "${dependency}" deve ser "${REGISTRY_SOURCE}/${dependency}#${tag}".`,
      );
    }
    if (!dependency.startsWith(`${REGISTRY_SOURCE}/`)) continue;

    const [name = "", reference] = dependency
      .slice(REGISTRY_SOURCE.length + 1)
      .split("#");
    if (!itemNames.includes(name)) {
      errors.push(
        `${item.name}: dependência "${dependency}" não existe no registry.`,
      );
    }
    if (reference !== tag) {
      errors.push(
        `${item.name}: dependência "${dependency}" deve usar a tag ${tag}.`,
      );
    }
  }
  return errors;
}

async function findFileErrors(item: IRegistryItem, version: string) {
  const errors: string[] = [];
  for (const file of item.files) {
    if (!existsSync(file.path)) {
      errors.push(`${item.name}: arquivo ${file.path} não existe.`);
      continue;
    }
    const content = await readFile(file.path, "utf8");
    const headers = [...content.matchAll(VERSION_HEADER_PATTERN)];
    const isHeaderValid =
      headers.length === 1 &&
      headers[0]?.[1] === item.name &&
      headers[0]?.[2] === version;
    if (!isHeaderValid) {
      errors.push(
        `${file.path}: falta a linha "${toVersionHeader(item.name, version)}".`,
      );
    }
    // A CLI apaga comentário na primeira linha, e o arquivo chegaria sem versão.
    if (headers[0]?.index === 0) {
      errors.push(
        `${file.path}: a linha de versão não pode ser a primeira do arquivo.`,
      );
    }
  }
  return errors;
}

function findTextErrors(source: string, text: string, tag: string) {
  const errors: string[] = [];
  for (const [reference, itemTag, sourceTag] of text.matchAll(
    SOURCE_REFERENCE_PATTERN,
  )) {
    const referenceTag = itemTag || sourceTag;
    if (referenceTag !== tag && referenceTag !== TAG_PLACEHOLDER) {
      errors.push(`${source}: "${reference}" deve usar a tag ${tag}.`);
    }
  }
  for (const [cli] of text.matchAll(SHADCN_CLI_PATTERN)) {
    if (cli !== SHADCN_CLI) {
      errors.push(`${source}: "${cli}" deve usar "${SHADCN_CLI}".`);
    }
  }
  return errors;
}

function findReadmeErrors({ registry, readme }: IRegistrySources, tag: string) {
  const errors = findTextErrors("README.md", readme, tag);
  for (const item of registry.items) {
    if (!readme.includes(`${REGISTRY_SOURCE}/${item.name}#${tag}`)) {
      errors.push(
        `README.md: falta o comando de ${item.name} com a tag ${tag}.`,
      );
    }
  }
  return errors;
}

export async function findRegistryErrors(sources: IRegistrySources) {
  const { version } = sources.packageJson;
  const tag = `v${version}`;
  const itemNames = sources.registry.items.map((item) => item.name);
  const errors = findReadmeErrors(sources, tag);

  for (const item of sources.registry.items) {
    if (item.meta?.version !== version) {
      errors.push(
        `${item.name}: meta.version é "${item.meta?.version}", mas o package.json diz "${version}".`,
      );
    }
    if (!existsSync(`${DEMOS_DIRECTORY}/${item.name}.demo.tsx`)) {
      errors.push(
        `${item.name}: falta a demo em ${DEMOS_DIRECTORY}/${item.name}.demo.tsx.`,
      );
    }
    if (!item.description?.startsWith(DESCRIPTION_PREFIX)) {
      errors.push(
        `${item.name}: description deve começar com "${DESCRIPTION_PREFIX.trim()}".`,
      );
    }
    if (!item.categories?.length) {
      errors.push(`${item.name}: falta categories.`);
    }
    if (!item.meta?.requirements) {
      errors.push(`${item.name}: falta meta.requirements.`);
    }
    errors.push(
      ...findTextErrors(
        `registry.json, ${item.name}`,
        `${item.description}\n${item.docs}`,
        tag,
      ),
    );
    errors.push(...findDependencyErrors(item, itemNames, tag));
    errors.push(...(await findFileErrors(item, version)));
  }
  return errors;
}
