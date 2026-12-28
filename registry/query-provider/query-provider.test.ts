import { useSuspenseQuery } from "@tanstack/react-query";
import { createElement } from "react";
import { renderToReadableStream } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { QueryProvider } from "@/components/query/query-provider";
import { getQueryClient, getQueryClientHolder } from "@/lib/query-client";
import { readErrorStatus, shouldRetryRequest } from "@/lib/query-client.util";

const inBrowser = () => vi.stubGlobal("window", {});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("nova tentativa", () => {
  it.each([400, 401, 403, 404, 409, 422, 200])("%d falha na hora", (status) => {
    inBrowser();
    expect(shouldRetryRequest(0, { status })).toBe(false);
    expect(shouldRetryRequest(0, { response: { status } })).toBe(false);
  });

  it.each([0, 408, 429, 500, 503])("%d tenta mais 2 vezes", (status) => {
    inBrowser();
    expect(shouldRetryRequest(0, { status })).toBe(true);
    expect(shouldRetryRequest(1, { status })).toBe(true);
    expect(shouldRetryRequest(2, { status })).toBe(false);
  });

  it("erro sem status tenta, e o do zod não", () => {
    inBrowser();
    expect(shouldRetryRequest(0, new TypeError("Failed to fetch"))).toBe(true);
    expect(shouldRetryRequest(0, { name: "ZodError" })).toBe(false);
  });

  it("no servidor não espera", () => {
    expect(shouldRetryRequest(0, { status: 503 })).toBe(false);
  });

  it("lê o status dos dois formatos", () => {
    expect(readErrorStatus({ status: 404 })).toBe(404);
    expect(
      readErrorStatus({ status: undefined, response: { status: 401 } }),
    ).toBe(401);
    expect(readErrorStatus(null)).toBeUndefined();
  });
});

describe("cliente", () => {
  it("é novo a cada requisição no servidor", () => {
    const first = getQueryClient();
    first.setQueryData(["me"], "Ana");
    expect(getQueryClient().getQueryData(["me"])).toBeUndefined();
  });

  it("é um só no navegador", () => {
    inBrowser();
    expect(getQueryClient()).toBe(getQueryClient());
  });

  it("avisa cada falha uma vez, com a origem e a última função", async () => {
    const { client, setHandlers } = getQueryClientHolder();
    const oldHandler = vi.fn();
    const onError = vi.fn();
    const onMutationError = vi.fn();
    setHandlers({ onError: oldHandler });
    setHandlers({ onError, mutationCallbacks: { onError: onMutationError } });
    const error = new Error("falhou");
    const queryFn = () => Promise.reject(error);

    await client.fetchQuery({ queryKey: ["x"], queryFn }).catch(() => {});
    expect(onError.mock.calls).toEqual([[error, "query"]]);

    const ownHandler = vi.fn();
    const mutation = client
      .getMutationCache()
      .build(client, { mutationFn: queryFn, onError: ownHandler });
    await mutation.execute(undefined).catch(() => {});
    expect(onError).toHaveBeenCalledTimes(2);
    expect(onError).toHaveBeenLastCalledWith(error, "mutation");
    expect(onMutationError).toHaveBeenCalledTimes(1);
    expect(ownHandler).toHaveBeenCalledTimes(1);
    expect(oldHandler).not.toHaveBeenCalled();
  });
});

describe("provider que suspende antes de montar", () => {
  const error = new Error("401");
  // Sem Suspense dentro do provider: ele é descartado antes de montar.
  function Screen() {
    useSuspenseQuery({
      queryKey: ["suspended"],
      queryFn: () => Promise.reject(error),
      retry: false,
    });
    return null;
  }
  const renderScreen = async (onError: () => void) => {
    const stream = await renderToReadableStream(
      createElement(QueryProvider, {
        onError,
        children: createElement(Screen),
      }),
      { onError: () => {} },
    ).catch(() => null);
    expect(stream).toBeNull();
  };

  it("no navegador, a primeira falha já chega ao onError", async () => {
    inBrowser();
    const onError = vi.fn();
    await renderScreen(onError);
    expect(onError.mock.calls).toEqual([[error, "query"]]);
  });

  it("no servidor, onError não roda", async () => {
    const onError = vi.fn();
    await renderScreen(onError);
    expect(onError).not.toHaveBeenCalled();
  });
});
