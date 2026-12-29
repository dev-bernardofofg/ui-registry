import {
  mutationOptions,
  type QueryClient,
  queryOptions,
} from "@tanstack/react-query";
import type { z } from "zod";

import { ResourceGoneError } from "./crud-resource.error";
import type {
  IResourceOptions,
  IResourceUpdateInput,
  ResourceId,
} from "./crud-resource.interface";
import {
  isGoneError,
  isLatestEdit,
  patchList,
  removeWhenUnused,
} from "./crud-resource.util";

// ui-registry: crud-resource v0.6.0
export function createResource<
  TItem extends z.ZodType,
  TList extends z.ZodType,
  TFilters extends z.ZodType,
  TCreate extends z.ZodType,
  TUpdate extends z.ZodType,
>({
  name,
  schemas,
  api,
}: IResourceOptions<TItem, TList, TFilters, TCreate, TUpdate>) {
  const keys = {
    all: () => [name] as const,
    lists: () => [name, "list"] as const,
    list: (filters: z.output<TFilters>) => [name, "list", filters] as const,
    // O id da URL é texto, e o da API costuma ser número: os dois são o mesmo registro.
    detail: (id: ResourceId) => [name, "detail", String(id)] as const,
  };

  const updateKey = [name, "update"];

  // Sem await: a API já confirmou, e a tela não espera a lista. Lista que falha marca erro só nela.
  const refreshLists = (client: QueryClient) => {
    const queryKey = keys.lists();
    for (const query of client.getQueryCache().findAll({ queryKey })) {
      const { data, fetchStatus } = query.state;
      if (data !== undefined || fetchStatus === "idle") continue;
      // Primeira busca ainda sem resposta: ela saiu antes da gravação, e o invalidate só esperaria por ela.
      // Quem espera a primeira, como um loader, recebe a resposta da segunda.
      void query.cancel({ silent: true, revert: true });
      void query.fetch().catch(() => undefined);
    }
    void client.invalidateQueries({ queryKey });
  };

  // Sem isto, abrir Editar antes de a lista chegar traria a linha antiga, e salvar gravaria o dado antigo.
  const patchLists = async (
    client: QueryClient,
    input: IResourceUpdateInput<z.output<TUpdate>>,
    item: z.output<TItem>,
  ) => {
    const { id, data } = input;
    const entries = client.getQueriesData({ queryKey: keys.lists() });
    await Promise.all(
      entries.map(async ([queryKey, list]) => {
        const patched = patchList(list, {
          id,
          changes: { ...Object(data) },
          item: { ...Object(item) },
        });
        if (!patched) return;
        // A linha da lista pode ter outro formato: na dúvida, ela fica como está.
        const { success } = await schemas.list.safeParseAsync(patched);
        if (!success || client.getQueryData(queryKey) !== list) return;
        client.setQueryData(queryKey, patched);
      }),
    );
  };

  const forgetDetail = async (client: QueryClient, id: ResourceId) => {
    const queryKey = keys.detail(id);
    await client.cancelQueries({ queryKey });
    removeWhenUnused(client, queryKey);
    // Com o detalhe ainda na tela, buscar de novo daria 404.
    await client.invalidateQueries({ queryKey, refetchType: "none" });
  };

  // 404 com o id de uma linha: outra pessoa apagou o registro, e a lista da tela ainda o mostra.
  const toRowError = async (
    client: QueryClient,
    id: ResourceId,
    error: unknown,
  ) => {
    if (!isGoneError(error)) return error;
    await forgetDetail(client, id);
    refreshLists(client);
    return new ResourceGoneError(error);
  };

  // A invalidação fica na mutationFn: em onSuccess, o da tela tomaria o lugar dela.
  return {
    keys,
    list: (filters: z.output<TFilters>) =>
      queryOptions({
        queryKey: keys.list(filters),
        queryFn: async ({ signal }) =>
          schemas.list.parseAsync(await api.list({ filters, signal })),
      }),
    detail: (id: ResourceId) =>
      queryOptions({
        queryKey: keys.detail(id),
        queryFn: async ({ signal }) =>
          schemas.item.parseAsync(await api.detail({ id, signal })),
      }),
    // Leitura como mutation: roda no clique, sempre vai à API, e o erro chega por onde chegam os outros.
    read: () =>
      mutationOptions({
        mutationKey: [name, "read"],
        // Sem conexão, falha na hora. Parada, abriria o dialog minutos depois.
        networkMode: "always",
        mutationFn: async (id: ResourceId, { client }) => {
          const { signal } = new AbortController();
          let answer: unknown;
          try {
            answer = await api.detail({ id, signal });
          } catch (error) {
            throw await toRowError(client, id, error);
          }
          return schemas.item.parseAsync(answer);
        },
      }),
    create: () =>
      mutationOptions({
        mutationKey: [name, "create"],
        mutationFn: async (data: z.output<TCreate>, { client }) => {
          const answer = await api.create(data);
          // A API já gravou: fora do schema é erro, mas a lista tem de mostrar o registro.
          try {
            return await schemas.item.parseAsync(answer);
          } finally {
            refreshLists(client);
          }
        },
      }),
    update: () =>
      mutationOptions({
        mutationKey: updateKey,
        mutationFn: async (
          input: IResourceUpdateInput<z.output<TUpdate>>,
          { client },
        ) => {
          const queryKey = keys.detail(input.id);
          let answer: unknown;
          try {
            answer = await api.update(input);
          } catch (error) {
            throw await toRowError(client, input.id, error);
          }
          try {
            const item = await schemas.item.parseAsync(answer);
            // Uma busca que saiu antes da edição traria o registro antigo de volta.
            await client.cancelQueries({ queryKey });
            const edits = client
              .getMutationCache()
              .findAll({ mutationKey: updateKey });
            // A resposta atrasada de uma edição não cobre a edição seguinte.
            if (isLatestEdit(edits, input)) {
              client.setQueryData(queryKey, item);
              await patchLists(client, input, item);
            }
            return item;
          } finally {
            // Duas edições podem chegar à API fora de ordem: ela dá a versão final.
            void client.invalidateQueries({ queryKey });
            refreshLists(client);
          }
        },
      }),
    remove: () =>
      mutationOptions({
        mutationKey: [name, "remove"],
        mutationFn: async (id: ResourceId, { client }) => {
          try {
            await api.remove(id);
          } catch (error) {
            throw await toRowError(client, id, error);
          }
          await forgetDetail(client, id);
          refreshLists(client);
        },
      }),
  };
}
