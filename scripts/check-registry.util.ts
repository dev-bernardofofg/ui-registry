import { readFile } from "node:fs/promises";

import { SHADCN_CLI } from "../src/constants/registry.constant.ts";
import type { IRegistry } from "../src/types/registry.interface.ts";
import { findCompilerErrors } from "./compiler-check.util.ts";
import { findLinkErrors, readRecipes } from "./recipe.util.ts";
import {
  README_FILE,
  REGISTRY_FILE,
  SHADCN_CLI_PATTERN,
  SOURCE_REFERENCE_PATTERN,
  TAG_PLACEHOLDER,
} from "./registry.constant.ts";
import {
  buildRegistry,
  findStaleFiles,
  toStaleError,
} from "./registry-build.util.ts";
import { findSourceErrors } from "./source-check.util.ts";

export async function readRegistry(): Promise<IRegistry> {
  return JSON.parse(await readFile(REGISTRY_FILE, "utf8"));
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

// Só na publicação: antes dela, a tag do título é a mesma do package.json.
export function findUpgradeErrors(readme: string, tag: string) {
  const title = `Vindo da ${tag}`;
  if (!readme.includes(`${title}:`)) return [];
  return [
    `${README_FILE}: "${title}" é a tag nova. O título leva a tag de onde a pessoa vem.`,
  ];
}

// Sem nomes, checa todos os itens. O que é gerado é conferido sempre.
export async function findRegistryErrors(names: string[]) {
  const { sources, registry, version, files, errors } = await buildRegistry();
  if (errors.length > 0) return errors;

  const tag = `v${version}`;
  for (const filePath of await findStaleFiles(files)) {
    errors.push(toStaleError(filePath));
  }
  const readme = await readFile(README_FILE, "utf8");
  const { recipes, root } = await readRecipes();
  const texts = [
    { source: README_FILE, text: readme },
    ...[root, ...recipes].map(({ path, text }) => ({ source: path, text })),
  ];
  for (const { source, text } of texts) {
    errors.push(
      ...findTextErrors(source, text, tag),
      ...findLinkErrors(source, text, tag),
    );
  }
  errors.push(...(await findCompilerErrors()));

  for (const item of selectItems(registry, names)) {
    const { notes = [] } = item.meta;
    const { liveProps: allowedLiveProps = {} } =
      sources.find(({ name }) => name === item.name) || {};
    const text = [item.description, item.docs, ...notes];
    errors.push(
      ...findTextErrors(`${item.name}: docs`, text.join("\n"), tag),
      ...(await findSourceErrors({ item, registry, allowedLiveProps })),
    );
  }
  return errors;
}

export function selectItems({ items }: IRegistry, names: string[]) {
  if (names.length === 0) return items;
  return names.map((name) => {
    const item = items.find((entry) => entry.name === name);
    if (!item) {
      throw new Error(`O item "${name}" não está no ${REGISTRY_FILE}.`);
    }
    return item;
  });
}
