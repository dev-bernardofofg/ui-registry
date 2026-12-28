import {
  mutationOptions,
  type QueryClient,
  queryOptions,
} from "@tanstack/react-query";
import type { z } from "zod";

import type {
  IResourceOptions,
  IResourceUpdateInput,
  ResourceId,
} from "./crud-resource.interface";
import { isLatestEdit, removeWhenUnused } from "./crud-resource.util";

// ui-registry: crud-resource v0.4.0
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

  const invalidateLists = (client: QueryClient) =>
    client.invalidateQueries({ queryKey: keys.lists() });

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
    create: () =>
      mutationOptions({
        mutationKey: [name, "create"],
        mutationFn: async (data: z.output<TCreate>, { client }) => {
          const answer = await api.create(data);
          // A API já gravou: fora do schema é erro, mas a lista tem de mostrar o registro.
          try {
            return await schemas.item.parseAsync(answer);
          } finally {
            await invalidateLists(client);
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
          const answer = await api.update(input);
          try {
            const item = await schemas.item.parseAsync(answer);
            // Uma busca que saiu antes da edição traria o registro antigo de volta.
            await client.cancelQueries({ queryKey });
            const edits = client
              .getMutationCache()
              .findAll({ mutationKey: updateKey });
            // A resposta atrasada de uma edição não cobre a edição seguinte.
            if (isLatestEdit(edits, input)) client.setQueryData(queryKey, item);
            return item;
          } finally {
            // Duas edições podem chegar à API fora de ordem: ela dá a versão final.
            await Promise.all([
              client.invalidateQueries({ queryKey }),
              invalidateLists(client),
            ]);
          }
        },
      }),
    remove: () =>
      mutationOptions({
        mutationKey: [name, "remove"],
        mutationFn: async (id: ResourceId, { client }) => {
          const queryKey = keys.detail(id);
          await api.remove(id);
          await client.cancelQueries({ queryKey });
          removeWhenUnused(client, queryKey);
          // Com o detalhe ainda na tela, buscar de novo daria 404.
          await client.invalidateQueries({ queryKey, refetchType: "none" });
          await invalidateLists(client);
        },
      }),
  };
}
