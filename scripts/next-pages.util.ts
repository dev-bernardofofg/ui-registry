import { type ChildProcess, spawn } from "node:child_process";
import { once } from "node:events";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

import { chromium } from "playwright-core";

import type { IRegistryItem } from "../src/types/registry.interface.ts";
import { DESKTOP_WIDTH, LOCAL_HOST, SETTLE_MS } from "./e2e.constant.ts";
import type { IE2eContext, IE2eTask, IGalleryServer } from "./e2e.interface.ts";
import { runTasks } from "./e2e-page.util.ts";
import { findFreePort } from "./e2e-server.util.ts";
import {
  NEXT_POLL_MS,
  NEXT_START_TIMEOUT_MS,
} from "./install-check.constant.ts";

async function waitForServer(origin: string, server: ChildProcess) {
  const deadline = performance.now() + NEXT_START_TIMEOUT_MS;
  while (performance.now() < deadline) {
    if (server.exitCode !== null) break;
    try {
      await fetch(origin);
      return;
    } catch {
      await sleep(NEXT_POLL_MS);
    }
  }
  throw new Error("o next start não respondeu.");
}

// Texto diferente o React acusa no console. Atributo, só em desenvolvimento: em produção ele deixa o do
// servidor na tela, calado. Por isso a comparação do atributo com a prop que o navegador calculou.
async function checkHydration({ page, demo }: IE2eContext) {
  const element = demo.locator("*").first();
  await element.waitFor({ state: "attached" });
  await page.waitForFunction(() => {
    const first = document.querySelector("[data-demo] *");
    return (
      first && Object.keys(first).some((key) => key.startsWith("__reactProps$"))
    );
  });
  await page.waitForTimeout(SETTLE_MS);
  const differences = await demo.evaluate((root) => {
    const found: string[] = [];
    for (const node of root.querySelectorAll("*")) {
      const propsKey = Object.keys(node).find((key) =>
        key.startsWith("__reactProps$"),
      );
      if (!propsKey) continue;
      const props: Record<string, unknown> = Reflect.get(node, propsKey);
      for (const [name, value] of Object.entries(props)) {
        if (!/^(?:aria-.+|data-.+|className|href|id|role|title)$/.test(name)) {
          continue;
        }
        let expected: string | null = String(value);
        if (value === null || value === undefined) expected = null;
        const attribute = name === "className" ? "class" : name;
        const actual = node.getAttribute(attribute);
        if (actual === expected) continue;
        found.push(
          `<${node.localName}> ${attribute}: servidor ${JSON.stringify(actual)}, navegador ${JSON.stringify(expected)}`,
        );
      }
    }
    return found;
  });
  if (differences.length > 0) {
    throw new Error(
      `HTML diferente entre servidor e navegador:\n${differences.join("\n")}`,
    );
  }
}

// packagesRoot: a pasta do node_modules, quando ela fica acima do projeto.
export async function startNextServer(
  directory: string,
  packagesRoot = directory,
): Promise<IGalleryServer> {
  const port = await findFreePort();
  const origin = `http://${LOCAL_HOST}:${port}`;
  // Sem shell: no Windows, encerrar o shell deixaria o servidor no ar.
  const server = spawn(
    process.execPath,
    [
      path.join(packagesRoot, "node_modules/next/dist/bin/next"),
      "start",
      "-H",
      LOCAL_HOST,
      "-p",
      String(port),
    ],
    { cwd: directory, stdio: "ignore" },
  );
  const close = async () => {
    if (server.exitCode !== null) return;
    const closed = once(server, "close");
    server.kill();
    await closed;
  };
  try {
    await waitForServer(origin, server);
  } catch (error) {
    await close();
    throw error;
  }
  return { origin, close };
}

export async function findNextPageErrors(
  directory: string,
  items: IRegistryItem[],
) {
  const { origin, close } = await startNextServer(directory);
  try {
    const browser = await chromium.launch({ channel: "chrome" });
    try {
      const tasks = items.map(({ name }): IE2eTask => ({
        item: name,
        name: "next start",
        origin,
        path: `/${name}`,
        width: DESKTOP_WIDTH,
        // Diferente do padrão do servidor: tema lido no render aparece.
        colorScheme: "dark",
        run: checkHydration,
      }));
      const results = await runTasks({ browser, tasks });
      return results
        .filter(({ error }) => error)
        .map(({ item, error }) => `${item}: ${error}`);
    } finally {
      await browser.close();
    }
  } finally {
    await close();
  }
}
