import { existsSync } from "node:fs";
import {
  cp,
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import {
  REGISTRY_SOURCE,
  SHADCN_CLI,
} from "../src/constants/registry.constant.ts";
import type { IRegistryItem } from "../src/types/registry.interface.ts";
import { toVersionHeader } from "./check-registry.util.ts";
import { runCommand } from "./command.util.ts";
import {
  EMPTY_PROJECT_DEPENDENCIES,
  EMPTY_PROJECT_DIRECTORY,
  LOCAL_REGISTRY_DIRECTORY,
  LOCAL_REGISTRY_PATH,
  TARGET_DIRECTORIES,
  TYPECHECK_LIBS,
} from "./registry.constant.ts";
import type { IPackageJson, IRegistrySources } from "./registry.interface.ts";

const toInstalledPath = (target: string) => {
  for (const [alias, directory] of Object.entries(TARGET_DIRECTORIES)) {
    if (target.startsWith(alias)) return target.replace(alias, directory);
  }
  throw new Error(`target "${target}" usa um alias que o script não conhece.`);
};

const toOwnDependencies = (item: IRegistryItem, items: IRegistryItem[]) =>
  items.filter((candidate) =>
    item.registryDependencies?.some((dependency) =>
      dependency.startsWith(`${REGISTRY_SOURCE}/${candidate.name}#`),
    ),
  );

// A tag ainda não existe: as dependências próprias passam a apontar para o JSON local.
async function buildLocalRegistry(directory: string) {
  await runCommand(`npx --yes ${SHADCN_CLI} build --output "${directory}"`);
  const ownReference = new RegExp(
    `${REGISTRY_SOURCE}/([a-z0-9-]+)#[\\w.-]+`,
    "g",
  );
  for (const fileName of await readdir(directory)) {
    const filePath = path.join(directory, fileName);
    const item = JSON.parse(await readFile(filePath, "utf8"));
    if (!item.registryDependencies) continue;

    item.registryDependencies = item.registryDependencies.map(
      (dependency: string) =>
        dependency.replace(ownReference, `${LOCAL_REGISTRY_PATH}/$1.json`),
    );
    await writeFile(filePath, JSON.stringify(item));
  }
}

async function createEmptyProject(
  directory: string,
  packageJson: IPackageJson,
) {
  await mkdir(path.join(directory, "src"), { recursive: true });
  const versions = Object.entries({
    ...packageJson.dependencies,
    ...packageJson.devDependencies,
  }).filter(([name]) => EMPTY_PROJECT_DEPENDENCIES.includes(name));

  await writeFile(
    path.join(directory, "package.json"),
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
  await runCommand("npm install --no-audit --no-fund --prefer-offline", {
    cwd: directory,
  });
}

async function findInstalledFileErrors(
  items: IRegistryItem[],
  directory: string,
) {
  const errors: string[] = [];
  for (const { name, files, meta } of items) {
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
  return errors;
}

async function checkItemInstall(
  item: IRegistryItem,
  sources: IRegistrySources,
  root: string,
) {
  const directory = path.join(root, item.name);
  await cp(path.join(root, EMPTY_PROJECT_DIRECTORY), directory, {
    recursive: true,
  });
  const output = await runCommand(
    `npx --yes ${SHADCN_CLI} add ${LOCAL_REGISTRY_PATH}/${item.name}.json --yes`,
    { cwd: directory, answerNo: true },
  );

  // A CLI pode sair com código 0 sem instalar: só o arquivo no lugar prova.
  const fileErrors = await findInstalledFileErrors(
    [item, ...toOwnDependencies(item, sources.registry.items)],
    directory,
  );
  if (fileErrors.length > 0) {
    throw new Error(`${item.name}: ${fileErrors.join(", ")}.\n${output}`);
  }
  for (const lib of TYPECHECK_LIBS) {
    await runCommand(
      `npx tsc --noEmit --target ${lib} --lib ${lib},DOM,DOM.Iterable`,
      { cwd: directory },
    );
  }
}

export async function checkInstalls(sources: IRegistrySources) {
  const root = await mkdtemp(path.join(tmpdir(), "ui-registry-"));
  try {
    await Promise.all([
      buildLocalRegistry(path.join(root, LOCAL_REGISTRY_DIRECTORY)),
      createEmptyProject(
        path.join(root, EMPTY_PROJECT_DIRECTORY),
        sources.packageJson,
      ),
    ]);
    const results = await Promise.allSettled(
      sources.registry.items.map((item) =>
        checkItemInstall(item, sources, root),
      ),
    );
    const errors = results.flatMap((result) => {
      if (result.status === "fulfilled") return [];
      return [String(result.reason)];
    });
    if (errors.length > 0) throw new Error(errors.join("\n"));
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 5 });
  }
}
