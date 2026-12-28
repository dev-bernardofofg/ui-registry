import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { IRegistryItem } from "../src/types/registry.interface.ts";
import { NEXT_PROJECT_DEPENDENCIES } from "./install-check.constant.ts";
import {
  ITEM_PACKAGE_RANGES,
  PACKAGE_FILE,
  REGISTRY_DIRECTORY,
} from "./registry.constant.ts";
import type { IDemoNeeds } from "./registry.interface.ts";
import { toImportPath, toPackageSpec } from "./registry.mapper.ts";
import { UI_PREFIX } from "./source-check.constant.ts";
import { readSourceFiles } from "./source-check.util.ts";

// A página é do servidor e importa cada arquivo do item. A demo entra por um arquivo de cliente e é
// desenhada no servidor durante o build: localStorage ou window no render falham aqui.
function toPageSource({ name, files }: IRegistryItem) {
  const paths = files
    .map(({ target }) => toImportPath(target))
    .filter((importPath) => !importPath.endsWith(".interface"));
  const imports = paths.map(
    (importPath, index) => `import * as module${index} from "${importPath}";`,
  );
  const names = paths.map((_importPath, index) => `module${index}`);
  return `${imports.join("\n")}
import { ClientDemo } from "./client-demo";

const modules = [${names.join(", ")}];

export default function Page() {
  return <main data-demo="${name}" data-modules={modules.length}><ClientDemo /></main>;
}
`;
}

const isDemoFile = (fileName: string) => fileName.includes(".demo.");

export async function readDemoNeeds(
  items: IRegistryItem[],
  allItems: IRegistryItem[],
): Promise<IDemoNeeds> {
  const imports = new Set<string>();
  for (const { name } of items) {
    for (const source of await readSourceFiles(name)) {
      if (!isDemoFile(source.fileName)) continue;
      for (const specifier of source.imports) imports.add(specifier);
    }
  }
  const specifiers = [...imports];
  return {
    components: specifiers
      .filter((specifier) => specifier.startsWith(UI_PREFIX))
      .map((specifier) => specifier.slice(UI_PREFIX.length)),
    packages: Object.keys(ITEM_PACKAGE_RANGES)
      .filter((name) =>
        specifiers.some(
          (specifier) => specifier === name || specifier.startsWith(`${name}/`),
        ),
      )
      .map(toPackageSpec),
    items: allItems.filter(({ files }) =>
      files.some(({ target }) => specifiers.includes(toImportPath(target))),
    ),
  };
}

async function writeItemPage(directory: string, item: IRegistryItem) {
  const page = path.join(directory, "src/app", item.name);
  await mkdir(page, { recursive: true });
  const source = `${REGISTRY_DIRECTORY}/${item.name}`;
  for (const fileName of await readdir(source)) {
    if (!isDemoFile(fileName)) continue;
    await cp(`${source}/${fileName}`, path.join(page, fileName));
  }
  await writeFile(
    path.join(page, "client-demo.tsx"),
    `"use client";\n\nexport { Demo as ClientDemo } from "./${item.name}.demo";\n`,
  );
  await writeFile(path.join(page, "page.tsx"), toPageSource(item));
}

export async function createNextProject(
  directory: string,
  items: IRegistryItem[],
) {
  const packagePath = path.join(directory, PACKAGE_FILE);
  const packageJson = JSON.parse(await readFile(packagePath, "utf8"));
  Object.assign(packageJson.dependencies, NEXT_PROJECT_DEPENDENCIES);
  await writeFile(packagePath, JSON.stringify(packageJson));

  const componentsPath = path.join(directory, "components.json");
  const components = JSON.parse(await readFile(componentsPath, "utf8"));
  components.rsc = true;
  await writeFile(componentsPath, JSON.stringify(components));

  await writeFile(
    path.join(directory, "postcss.config.mjs"),
    'export default { plugins: { "@tailwindcss/postcss": {} } };\n',
  );
  // O tsc já rodou nas outras provas, e o do Next exige uma versão que o projeto pode não ter.
  await writeFile(
    path.join(directory, "next.config.mjs"),
    "export default { typescript: { ignoreBuildErrors: true } };\n",
  );
  await cp("src/demos", path.join(directory, "src/demos"), { recursive: true });
  await mkdir(path.join(directory, "src/app"), { recursive: true });
  await writeFile(
    path.join(directory, "src/app/layout.tsx"),
    `import "../index.css";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
`,
  );
  // Sem ícone, o navegador acusa um 404 em toda página.
  await writeFile(
    path.join(directory, "src/app/icon.svg"),
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1" />',
  );
  for (const item of items) await writeItemPage(directory, item);
}
