import type { Page } from "playwright-core";

import type { FakeApiHandler, IFakeCall } from "./recipe.interface.ts";

const API_PATTERN = "**/api/**";
const API_PREFIX = "/api";

// A API da receita no navegador: o projeto usa o fetch de verdade, e a resposta sai daqui.
export async function serveApi(page: Page, handle: FakeApiHandler) {
  const calls: IFakeCall[] = [];
  await page.route(API_PATTERN, async (route) => {
    const request = route.request();
    const { pathname, searchParams } = new URL(request.url());
    const call: IFakeCall = {
      method: request.method(),
      path: pathname.slice(API_PREFIX.length),
      search: searchParams,
      body: JSON.parse(request.postData() || "null"),
    };
    calls.push(call);
    const { status = 200, body = null, delayMs = 0, headers } = handle(call);
    await page.waitForTimeout(delayMs).catch(() => undefined);
    // A página pode ter cancelado a chamada ou fechado durante a espera.
    await route
      .fulfill({
        status,
        headers: { "Content-Type": "application/json", ...headers },
        body: status === 204 ? "" : JSON.stringify(body),
      })
      .catch(() => undefined);
  });
  return calls;
}

export const countCalls = (calls: IFakeCall[], method: string) =>
  calls.filter((call) => call.method === method).length;

export const readAddress = (page: Page) => {
  const { pathname, search } = new URL(page.url());
  return `${pathname}${search}`;
};
