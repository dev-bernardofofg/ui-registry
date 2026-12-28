import { mkdir } from "node:fs/promises";

import type { Browser, Page } from "playwright-core";

import {
  ACTION_TIMEOUT_MS,
  DESKTOP_WIDTH,
  E2E_FAILURES_DIRECTORY,
  MAX_TABS,
  PHONE_WIDTH,
  RESIZE_SETTLE_MS,
  SETTLE_MS,
  VIEWPORT_HEIGHT,
} from "./e2e.constant.ts";
import type {
  IE2eContext,
  IE2eResult,
  IE2eRunInput,
  IE2eTask,
} from "./e2e.interface.ts";

async function checkLayout(page: Page) {
  const { overflow, repeatedIds } = await page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement;
    const ids = [...document.querySelectorAll("[id]")].map(({ id }) => id);
    return {
      overflow: scrollWidth - clientWidth,
      repeatedIds: ids.filter((id, index) => ids.indexOf(id) !== index),
    };
  });
  if (overflow > 0) {
    throw new Error(`a página rola ${overflow}px para o lado.`);
  }
  if (repeatedIds.length > 0) {
    throw new Error(`id repetido: ${repeatedIds.join(", ")}.`);
  }
}

export async function checkView({ page }: IE2eContext) {
  await page.waitForTimeout(SETTLE_MS);
  await checkLayout(page);
}

// Sem abrir a página de novo: a tela já está como o roteiro deixou.
export async function checkBothWidths(context: IE2eContext) {
  const { page } = context;
  await checkView(context);
  let width = PHONE_WIDTH;
  if (page.viewportSize()?.width === PHONE_WIDTH) width = DESKTOP_WIDTH;
  await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
  await page.waitForTimeout(RESIZE_SETTLE_MS);
  await checkLayout(page);
}

async function collectPageErrors(
  page: Page,
  { origin, expectedErrors }: IE2eTask,
) {
  const errors: string[] = [];
  const report = (message: string) => {
    if (!expectedErrors?.test(message)) errors.push(message);
  };
  page.on("console", (message) => {
    if (message.type() === "error") report(`console: ${message.text()}`);
  });
  page.on("pageerror", (error) => report(`erro na página: ${error.message}`));
  await page.route(
    (url) => url.protocol.startsWith("http") && url.origin !== origin,
    (route) => {
      report(`a demo usou a rede: ${route.request().url()}`);
      return route.abort();
    },
  );
  return errors;
}

const toFileName = (text: string) =>
  text.replaceAll(/[^\p{L}\p{N}]+/gu, "-").toLowerCase();

async function runTask(browser: Browser, task: IE2eTask): Promise<IE2eResult> {
  const { item, name, origin, path, width, colorScheme, timeZone } = task;
  const context = await browser.newContext({
    colorScheme,
    viewport: { width, height: VIEWPORT_HEIGHT },
    locale: "pt-BR",
    timezoneId: timeZone,
  });
  context.setDefaultTimeout(ACTION_TIMEOUT_MS);
  const page = await context.newPage();
  const pageErrors = await collectPageErrors(page, task);
  const demo = page.locator(`[data-demo="${item}"]`);

  let error = "";
  try {
    await page.goto(`${origin}${path}`);
    await demo.waitFor();
    await task.run({ page, demo });
  } catch (cause) {
    error = String(cause);
  }
  error = [error, ...pageErrors].filter(Boolean).join("\n");
  if (error) {
    const imagePath = `${E2E_FAILURES_DIRECTORY}/${item}-${toFileName(name)}.png`;
    await mkdir(E2E_FAILURES_DIRECTORY, { recursive: true });
    await page.screenshot({ path: imagePath, fullPage: true });
    error += `\nimagem: ${imagePath}`;
  }
  await context.close();
  return { item, name, error };
}

export async function runTasks({ browser, tasks }: IE2eRunInput) {
  const queue = [...tasks];
  const results: IE2eResult[] = [];
  const runQueue = async () => {
    for (let task = queue.shift(); task; task = queue.shift()) {
      results.push(await runTask(browser, task));
    }
  };
  await Promise.all(Array.from({ length: MAX_TABS }, runQueue));
  return results;
}
