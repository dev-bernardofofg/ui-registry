import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { CATEGORY_LABELS } from "../src/constants/registry.constant.ts";
import type { IRegistryItem } from "../src/types/registry.interface.ts";
import { runCommand, toShortOutput } from "./command.util.ts";
import {
  CLI_OUTPUT_MARKER,
  INSTALL_LOGS_DIRECTORY,
  MAX_INSTALLS,
} from "./install-check.constant.ts";
import {
  createFakeGithub,
  createFakeNpm,
  findShadcnCli,
} from "./install-github.util.ts";
import { createNextProject, readDemoNeeds } from "./install-next.util.ts";
import {
  addItems,
  checkDeclaredPackages,
  checkInstalledFiles,
  checkTypes,
  createEmptyProject,
} from "./install-project.util.ts";
import type {
  IInstallContext,
  IInstallInput,
  InstallRunner,
} from "./registry.interface.ts";
import { findNextPageErrors } from "./next-pages.util.ts";
import { ROUTER_FRAMEWORK } from "./registry.constant.ts";
import { toFileName } from "./registry.mapper.ts";
import { findFrameworkErrors, toItemChain } from "./registry-chain.util.ts";

// A CLI imprime o docs de cada item: a saída inteira fica no arquivo, e aqui sai o motivo.
export async function saveFailure(name: string, error: unknown) {
  const logPath = `${INSTALL_LOGS_DIRECTORY}/${toFileName(name)}.log`;
  await mkdir(INSTALL_LOGS_DIRECTORY, { recursive: true });
  await writeFile(logPath, String(error));
  const [reason = ""] = String(error).split(CLI_OUTPUT_MARKER);
  return `${name}: ${toShortOutput(reason)}\nsaída inteira: ${logPath}`;
}

export const toFullChain = (
  items: IRegistryItem[],
  allItems: IRegistryItem[],
) => [...new Set(items.flatMap((item) => toItemChain(item, allItems)))];

async function withContext(
  { version }: IInstallInput,
  run: (context: IInstallContext) => Promise<string[]>,
) {
  const root = await mkdtemp(path.join(tmpdir(), "ui-registry-"));
  try {
    const cli = await findShadcnCli();
    const env = await createFakeGithub(root, `v${version}`);
    return await run({ root, cli, env });
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 5 });
  }
}

async function installIsolated(
  item: IRegistryItem,
  allItems: IRegistryItem[],
  context: IInstallContext,
) {
  const directory = path.join(context.root, item.name);
  await rm(directory, { recursive: true, force: true });
  await createEmptyProject(directory);
  const output = await addItems({ directory, items: [item] }, context);
  try {
    await checkInstalledFiles(directory, toItemChain(item, allItems));
    await checkDeclaredPackages(directory);
    await checkTypes(directory, process.cwd());
  } catch (error) {
    throw new Error(`${error}${CLI_OUTPUT_MARKER}${output}`);
  }
}

// Um projeto por item, com a CLI real e o npm falso. Prova que o item não depende de outro por acaso.
export const checkIsolated: InstallRunner = (input) =>
  withContext(input, async (context) => {
    // Um node_modules para todos: cada projeto procura nas pastas de cima.
    await symlink(
      path.resolve("node_modules"),
      path.join(context.root, "node_modules"),
      "junction",
    );
    const env = { ...context.env, ...(await createFakeNpm(context.root)) };

    const errors: string[] = [];
    const queue = [...input.items];
    const runQueue = async () => {
      for (let item = queue.shift(); item; item = queue.shift()) {
        const install = () =>
          installIsolated(item, input.allItems, { ...context, env });
        try {
          await install();
        } catch (firstError) {
          // Rede falha às vezes. A saída da primeira fica guardada, e a repetição não passa calada.
          const firstFailure = await saveFailure(item.name, firstError);
          try {
            await install();
            console.log(`repetiu ${firstFailure}`);
          } catch (error) {
            errors.push(await saveFailure(item.name, error));
            continue;
          }
        }
        console.log(`ok      ${item.name}`);
      }
    };
    await Promise.all(Array.from({ length: MAX_INSTALLS }, runQueue));
    return errors;
  });

async function runSetups(directory: string, chain: IRegistryItem[]) {
  const setups = new Set(chain.map(({ meta }) => meta.setup));
  for (const setup of setups) {
    if (setup) await runCommand(setup, { cwd: directory });
  }
}

// npm de verdade, um projeto por família. Com itens pedidos, um projeto só, com todos juntos.
export const checkReal: InstallRunner = (input) =>
  withContext(input, async (context) => {
    const groups = new Map<string, IRegistryItem[]>();
    if (input.isPartial) groups.set("itens pedidos", input.items);
    else {
      for (const [id, label] of Object.entries(CATEGORY_LABELS)) {
        const items = input.items.filter(({ categories }) =>
          categories.includes(id),
        );
        if (items.length > 0) groups.set(label, items);
      }
    }

    const errors: string[] = [];
    // Um de cada vez: vários npm install juntos param a máquina.
    for (const [label, items] of groups) {
      const directory = path.join(context.root, "real");
      try {
        await createEmptyProject(directory);
        const chain = toFullChain(items, input.allItems);
        await addItems({ directory, items }, context);
        await runSetups(directory, chain);
        // Item sem dependência não chama o npm, e o projeto ficaria sem o próprio tsc.
        await runCommand("npm install", { cwd: directory });
        await checkInstalledFiles(directory, chain);
        await checkTypes(directory, directory);
        console.log(`ok      ${label}: ${items.length} itens`);
      } catch (error) {
        errors.push(await saveFailure(label, error));
      }
      await rm(directory, { recursive: true, force: true, maxRetries: 5 });
    }
    return errors;
  });

// Um projeto Next com tudo: sem "use client" no lugar certo, o build falha. Depois, cada página abre no
// Chrome, e HTML diferente entre servidor e navegador falha.
export const checkNext: InstallRunner = (input) =>
  withContext(input, async (context) => {
    const directory = path.join(context.root, "next");
    // Item que diz servir no Next e puxa o roteador é falha, e não prova pulada.
    const frameworkErrors = findFrameworkErrors(input.allItems);
    if (frameworkErrors.length > 0) return frameworkErrors;
    const items = input.items.filter(
      ({ meta }) => meta.framework !== ROUTER_FRAMEWORK,
    );
    const routerItems = input.items.filter((item) => !items.includes(item));
    if (routerItems.length > 0) {
      const names = routerItems.map(({ name }) => name).join(", ");
      console.log(`fora    só TanStack Router, declarados: ${names}`);
    }
    if (items.length === 0) return [];
    try {
      const needs = await readDemoNeeds(items, input.allItems);
      const allItems = [...new Set([...items, ...needs.items])];
      const chain = toFullChain(allItems, input.allItems);
      await createEmptyProject(directory);
      await createNextProject(directory, items);
      await addItems(
        { directory, items: allItems, components: needs.components },
        context,
      );
      await runSetups(directory, chain);
      if (needs.packages.length > 0) {
        await runCommand(
          `npm install ${needs.packages.map((spec) => `"${spec}"`).join(" ")}`,
          {
            cwd: directory,
          },
        );
      }
      // Item sem dependência não chama o npm, e o npx usaria um Next do cache.
      await runCommand("npm install", { cwd: directory });
      await checkInstalledFiles(directory, chain);
      await runCommand("npx next build", { cwd: directory });
      console.log(`ok      next build: ${items.length} itens`);
      const errors = await findNextPageErrors(directory, items);
      if (errors.length === 0) {
        console.log(`ok      next start: ${items.length} páginas no Chrome`);
      }
      return errors;
    } catch (error) {
      return [await saveFailure("next", error)];
    }
  });
