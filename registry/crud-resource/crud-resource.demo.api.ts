import { z } from "zod";

import { fakeRequest } from "@/demos/demo-api.util";
import { createResource } from "@/lib/crud-resource";
import type { ResourceId } from "@/lib/crud-resource.interface";

import { DEMO_DELAY_MS, INITIAL_CLIENTS } from "./crud-resource.demo.constant";
import {
  clientFiltersSchema,
  clientInputSchema,
  clientSchema,
} from "./crud-resource.demo.schema";

const createNotFound = () =>
  Object.assign(new Error("Not Found"), { status: 404 });

const answer = (data: unknown, signal?: AbortSignal) =>
  fakeRequest({ data, signal, delayMs: DEMO_DELAY_MS });

// O "servidor" fica na memória da demo.
export function createDemoResource() {
  let rows = INITIAL_CLIENTS;
  let nextId = rows.length + 1;

  const has = (id: ResourceId) => rows.some((row) => row.id === Number(id));

  const clients = createResource({
    name: "crud-resource-clients",
    schemas: {
      item: clientSchema,
      list: z.array(clientSchema),
      filters: clientFiltersSchema,
      create: clientInputSchema,
      update: clientInputSchema.partial(),
    },
    api: {
      list: ({ filters, signal }) =>
        answer(
          rows.filter(
            ({ status }) => !filters.status || status === filters.status,
          ),
          signal,
        ),
      detail: ({ id, signal }) =>
        answer(
          rows.find((row) => row.id === Number(id)),
          signal,
        ),
      create: (data) => {
        const client = { ...data, id: nextId };
        nextId += 1;
        rows = [...rows, client];
        return answer(client);
      },
      update: async ({ id, data }) => {
        if (!has(id)) throw createNotFound();
        rows = rows.map((row) => {
          if (row.id !== Number(id)) return row;
          return { ...row, ...data };
        });
        return answer(rows.find((row) => row.id === Number(id)));
      },
      remove: async (id) => {
        if (!has(id)) throw createNotFound();
        rows = rows.filter((row) => row.id !== Number(id));
        return answer(null);
      },
    },
  });

  // Outra pessoa apaga direto no servidor: o cache desta tela não fica sabendo.
  const removeElsewhere = (id: ResourceId) => {
    rows = rows.filter((row) => row.id !== Number(id));
  };

  return { clients, removeElsewhere };
}
