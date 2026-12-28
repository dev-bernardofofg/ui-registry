import { existsSync } from "node:fs";
import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { REGISTRY_SOURCE } from "../src/constants/registry.constant.ts";
import type { IRegistryItem } from "../src/types/registry.interface.ts";
import { runCommand } from "./command.util.ts";
import {
  EMPTY_PROJECT_DEPENDENCIES,
  NPM_CALLS_FILE,
  TYPECHECK_LIBS,
} from "./install-check.constant.ts";
import { PACKAGE_FILE, TARGET_DIRECTORIES } from "./registry.constant.ts";
import type {
  IInstallContext,
  IInstallProject,
  IPackageJson,
} from "./registry.interface.ts";
import { toVersionHeader } from "./registry.mapper.ts";
import { PACKAGE_NAME_PATTERN } from "./source-check.constant.ts";
import { parseSource } from "./source-parse.util.ts";

export const toInstalledPath = (target: string) => {
  for (const [alias, directory] of Object.entries(TARGET_DIRECTORIES)) {
    if (target.startsWith(alias)) return target.replace(alias, directory);
  }
  throw new Error(`target "${target}" usa um alias que o script não conhece.`);
};

export async function createEmptyProject(directory: string) {
  const { dependencies, devDependencies }: IPackageJson = JSON.parse(
    await readFile(PACKAGE_FILE, "utf8"),
  );
  const versions = Object.entries({
    ...dependencies,
    ...devDependencies,
  }).filter(([name]) => EMPTY_PROJECT_DEPENDENCIES.includes(name));

  await mkdir(path.join(directory, "src"), { recursive: true });
  await writeFile(
    path.join(directory, PACKAGE_FILE),
    JSON.stringify({
      name: "ui-registry-install-check",
      private: true,
      type: "module",
      dependencies: Object.fromEntries(versions),
    }),
  );
  await writeFile(
    path.join(directory, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        target: "ES2023",
        lib: ["ES2023", "DOM", "DOM.Iterable"],
        module: "ESNext",
        moduleResolution: "Bundler",
        jsx: "react-jsx",
        strict: true,
        skipLibCheck: true,
        noEmit: true,
        paths: { "@/*": ["./src/*"] },
      },
      include: ["src"],
    }),
  );
  await writeFile(
    path.join(directory, "src/index.css"),
    '@import "tailwindcss";\n@import "tw-animate-css";\n',
  );
  await cp("components.json", path.join(directory, "components.json"));
}

export const addItems = (
  { directory, items, components = [] }: IInstallProject,
  { cli, env }: IInstallContext,
) => {
  const addresses = items.map(
    ({ name, meta }) => `"${REGISTRY_SOURCE}/${name}#v${meta.version}"`,
  );
  return runCommand(
    `"${process.execPath}" "${cli}" add ${[...addresses, ...components].join(" ")} --yes`,
    { cwd: directory, answerNo: true, env },
  );
};

// A CLI pode sair com código 0 sem instalar: só o arquivo no lugar prova.
export async function checkInstalledFiles(
  directory: string,
  chain: IRegistryItem[],
) {
  const errors: string[] = [];
  for (const { name, files, meta } of chain) {
    for (const file of files) {
      const filePath = toInstalledPath(file.target);
      if (!existsSync(path.join(directory, filePath))) {
        errors.push(`não instalou ${filePath}`);
        continue;
      }
      const content = await readFile(path.join(directory, filePath), "utf8");
      const lines = content.split(/\r?\n/);
      if (!lines.includes(toVersionHeader(name, meta.version))) {
        errors.push(`${filePath} chegou sem a linha de versão`);
      }
    }
  }
  if (errors.length > 0) throw new Error(errors.join("\n"));
}

// O node_modules da prova isolada tem tudo: o tsc não acusa pacote que faltaria no projeto.
export async function checkDeclaredPackages(directory: string) {
  const { dependencies }: IPackageJson = JSON.parse(
    await readFile(path.join(directory, PACKAGE_FILE), "utf8"),
  );
  const installed = Object.keys(dependencies);
  const callsPath = path.join(directory, NPM_CALLS_FILE);
  if (existsSync(callsPath)) {
    const calls = (await readFile(callsPath, "utf8")).trim().split("\n");
    const specs: string[] = calls.flatMap((call) => JSON.parse(call));
    installed.push(...specs.map((spec) => spec.replace(/(?<=.)@.*$/, "")));
  }

  const source = path.join(directory, "src");
  const missing = new Set<string>();
  for (const fileName of await readdir(source, { recursive: true })) {
    if (!/\.tsx?$/.test(fileName)) continue;
    const content = await readFile(path.join(source, fileName), "utf8");
    for (const specifier of parseSource(fileName, content).imports) {
      if (/^(?:\.|@\/)/.test(specifier)) continue;
      const [packageName = ""] = PACKAGE_NAME_PATTERN.exec(specifier) || [];
      if (!installed.includes(packageName)) {
        missing.add(`${packageName}, importado por ${fileName}`);
      }
    }
  }
  if (missing.size > 0) {
    throw new Error(`pacote que a CLI não instala: ${[...missing].join("; ")}`);
  }
}

export async function checkTypes(directory: string, typescriptRoot: string) {
  const tsc = path.join(typescriptRoot, "node_modules/typescript/bin/tsc");
  for (const lib of TYPECHECK_LIBS) {
    await runCommand(
      `"${process.execPath}" "${tsc}" --noEmit --target ${lib} --lib ${lib},DOM,DOM.Iterable`,
      { cwd: directory },
    );
  }
}
