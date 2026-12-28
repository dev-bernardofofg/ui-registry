import { deepStrictEqual } from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";

import type { Locator } from "playwright-core";

import { EXPECT_INTERVAL_MS, EXPECT_TIMEOUT_MS } from "./e2e.constant.ts";

// Lê de novo até bater: o React pode ainda não ter pintado.
export async function expectEqual<TValue>(
  read: () => Promise<TValue>,
  expected: TValue,
) {
  const deadline = performance.now() + EXPECT_TIMEOUT_MS;
  while (true) {
    const actual = await read();
    try {
      deepStrictEqual(actual, expected);
      return;
    } catch (error) {
      if (performance.now() > deadline) throw error;
      await sleep(EXPECT_INTERVAL_MS);
    }
  }
}

// O bloco <DemoState title="...">.
export const findState = (demo: Locator, title: string) =>
  demo.locator(`[data-demo-state="${title}"]`);

// O valor de <DemoValues> ou <DemoOutput>. undefined aparece como "[undefined]".
export async function readOutput(demo: Locator, label = "Valor atual") {
  const text = await demo
    .locator(`[data-demo-output="${label}"]`)
    .textContent();
  return JSON.parse(text || "null");
}

export const isFocused = (locator: Locator) =>
  locator.evaluate((element) => element === document.activeElement);

// Não usa a área de transferência, que é a da pessoa. Se o campo não trata a colagem, o texto entra como digitado.
export const pasteText = (locator: Locator, text: string) =>
  locator.evaluate((element, pasted) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData("text/plain", pasted);
    const event = new ClipboardEvent("paste", {
      bubbles: true,
      cancelable: true,
      clipboardData,
    });
    if (element instanceof HTMLElement) element.focus();
    if (element.dispatchEvent(event)) {
      document.execCommand("insertText", false, pasted);
    }
  }, text);

// Com a página ocupada, os dois cliques ficam na fila e chegam colados, antes de um setTimeout(0): é nele
// que o TanStack Query avisa o isPending. O dblclick() do Playwright deixa tempo de sobra entre eles.
export const clickTwiceInQueue = (locator: Locator) =>
  locator.evaluate(async (element: HTMLElement) => {
    const click = () =>
      scheduler.postTask(() => element.click(), { priority: "user-blocking" });
    await Promise.all([click(), click()]);
  });
