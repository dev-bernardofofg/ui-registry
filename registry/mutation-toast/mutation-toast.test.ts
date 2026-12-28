import {
  MutationCache,
  type MutationMeta,
  type MutationOptions,
  QueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";

import { createMutationToast } from "@/lib/mutation-toast";
import type { IMutationToastOptions } from "@/lib/mutation-toast.interface";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const FAILURE = new Error("Request failed with status code 500");

function createClient(options?: IMutationToastOptions) {
  return new QueryClient({
    mutationCache: new MutationCache(createMutationToast(options)),
  });
}

const run = (client: QueryClient, options: MutationOptions) =>
  client
    .getMutationCache()
    .build(client, options)
    .execute(undefined)
    .catch(() => {});

const succeed = async () => "ok";
const fail = () => Promise.reject(FAILURE);

beforeEach(() => {
  vi.clearAllMocks();
});

describe("aviso", () => {
  it("de sucesso só sai com successMessage", async () => {
    const client = createClient();
    await run(client, { mutationFn: succeed });
    expect(toast.success).not.toHaveBeenCalled();
    await run(client, {
      mutationFn: succeed,
      meta: { successMessage: "Salvo" },
    });
    expect(vi.mocked(toast.success).mock.calls).toEqual([["Salvo"]]);
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("de erro sai uma vez, mesmo com onError na mutation e nova tentativa", async () => {
    const onError = vi.fn();
    await run(createClient(), {
      mutationFn: fail,
      onError,
      retry: 1,
      retryDelay: 0,
    });
    expect(onError).toHaveBeenCalledTimes(1);
    expect(vi.mocked(toast.error).mock.calls).toEqual([
      ["Não foi possível concluir. Tente de novo."],
    ]);
  });

  it("usa errorMessage, depois getErrorMessage", async () => {
    const client = createClient({ getErrorMessage: () => "Do servidor" });
    await run(client, { mutationFn: fail, meta: { errorMessage: "Do meta" } });
    await run(client, { mutationFn: fail });
    expect(vi.mocked(toast.error).mock.calls).toEqual([
      ["Do meta"],
      ["Do servidor"],
    ]);
  });

  it("a mutation e o getErrorMessage podem calar", async () => {
    await run(createClient(), {
      mutationFn: fail,
      meta: { errorMessage: false },
    });
    await run(createClient({ getErrorMessage: () => null }), {
      mutationFn: fail,
      meta: { errorMessage: "Do meta" },
    });
    expect(toast.error).not.toHaveBeenCalled();
  });
});

describe("invalidates", () => {
  it("invalida só as chaves declaradas, e só no sucesso", async () => {
    const client = createClient();
    client.setQueryData(["clients", { page: 1 }], []);
    client.setQueryData(["orders"], []);
    const meta: MutationMeta = { invalidates: [["clients"]] };
    const isInvalidated = (key: unknown[]) =>
      client.getQueryState(key)?.isInvalidated;

    await run(client, { mutationFn: fail, meta });
    expect(isInvalidated(["clients", { page: 1 }])).toBe(false);
    await run(client, { mutationFn: succeed, meta });
    expect(isInvalidated(["clients", { page: 1 }])).toBe(true);
    expect(isInvalidated(["orders"])).toBe(false);
  });
});

it("meta é tipado: chave errada não compila", () => {
  expectTypeOf<MutationMeta["errorMessage"]>().toEqualTypeOf<
    string | false | undefined
  >();
  // @ts-expect-error erro de digitação em successMessage
  const meta: MutationMeta = { sucessMessage: "Salvo" };
  expect(meta).toBeDefined();
});
