import { existsSync } from "node:fs";
import { rm } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { chromium } from "playwright-core";

import { ITEM_PATH_PREFIX } from "../src/constants/registry.constant.ts";
import { readRegistry, selectItems } from "./check-registry.util.ts";
import {
  DESKTOP_WIDTH,
  DEV_BUILD_DIRECTORY,
  E2E_FAILURES_DIRECTORY,
  PHONE_WIDTH,
  PRODUCTION_BUILD_DIRECTORY,
} from "./e2e.constant.ts";
import type { IE2eModule, IE2eTask } from "./e2e.interface.ts";
import { checkBothWidths, checkView, runTasks } from "./e2e-page.util.ts";
import { serveGallery } from "./e2e-server.util.ts";
import { REGISTRY_DIRECTORY } from "./registry.constant.ts";

const startedAt = performance.now();
const items = selectItems(await readRegistry(), process.argv.slice(2));
await rm(E2E_FAILURES_DIRECTORY, { recursive: true, force: true });

const production = await serveGallery("production", PRODUCTION_BUILD_DIRECTORY);
const development = await serveGallery("development", DEV_BUILD_DIRECTORY);
const browser = await chromium.launch({ channel: "chrome" });

try {
  const tasks: IE2eTask[] = [];
  for (const { name: item } of items) {
    const path = `${ITEM_PATH_PREFIX}${item}`;
    const { origin } = production;
    // Cada largura e cada tema abre a página uma vez, e os quatro pares são conferidos.
    const views = [
      { width: PHONE_WIDTH, colorScheme: "light" },
      { width: DESKTOP_WIDTH, colorScheme: "dark" },
    ] as const;
    for (const { width, colorScheme } of views) {
      tasks.push({
        item,
        name: `tela ${colorScheme}, aberta em ${width}`,
        origin,
        path,
        width,
        colorScheme,
        run: checkBothWidths,
      });
    }

    const filePath = resolve(`${REGISTRY_DIRECTORY}/${item}/${item}.e2e.ts`);
    if (!existsSync(filePath)) throw new Error(`Falta ${filePath}.`);
    const { scenarios }: IE2eModule = await import(
      pathToFileURL(filePath).href
    );
    if (scenarios.length === 0) {
      throw new Error(`${item}: "scenarios" está vazio em ${filePath}.`);
    }
    for (const scenario of scenarios) {
      const {
        name,
        width = DESKTOP_WIDTH,
        timeZone,
        expectedErrors,
      } = scenario;
      const task: IE2eTask = {
        item,
        name,
        origin,
        path,
        width,
        colorScheme: "light",
        timeZone,
        expectedErrors,
        // O defeito pode só aparecer depois do clique: menu aberto, linha nova, erro de envio.
        run: async (context) => {
          await scenario.run(context);
          await checkBothWidths(context);
        },
      };
      // De novo com o React de desenvolvimento: só ele avisa de key repetida e HTML inválido.
      tasks.push(task, {
        ...task,
        name: `${name} (React de desenvolvimento)`,
        origin: development.origin,
        run: async (context) => {
          await scenario.run(context);
          await checkView(context);
        },
      });
    }
  }

  const results = await runTasks({ browser, tasks });
  for (const { name } of items) {
    const own = results.filter(({ item }) => item === name);
    const failures = own.filter(({ error }) => error);
    if (failures.length === 0) {
      console.log(`ok      ${name}: ${own.length} checagens`);
      continue;
    }
    process.exitCode = 1;
    console.error(`falhou  ${name}: ${failures.length} de ${own.length}`);
    for (const failure of failures) {
      console.error(`- ${failure.name}\n${failure.error}`);
    }
  }
} finally {
  await browser.close();
  await Promise.all([production.close(), development.close()]);
}
const seconds = Math.round((performance.now() - startedAt) / 1000);
console.log(`${items.length} itens em ${seconds} s.`);
