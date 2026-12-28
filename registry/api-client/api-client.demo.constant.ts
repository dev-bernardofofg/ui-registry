import type { IFakeReply } from "@/demos/types/demo.interface";
import { createApiClient } from "@/lib/api-client";

import type { IDemoCall } from "./api-client.demo.interface";
import { clientSchema } from "./api-client.demo.schema";
import { sendFakeRequest } from "./api-client.demo.util";

const api = createApiClient({ baseUrl: "/api/v1", fetch: sendFakeRequest });

export const SLOW_DELAY_MS = 4000;

export const FAKE_REPLIES: Record<string, IFakeReply> = {
  "GET /api/v1/clients/1": { body: { id: 1, name: "Ana Souza" } },
  "DELETE /api/v1/clients/1": { status: 204 },
  "GET /api/v1/clients/2": { body: { id: "2" } },
  "GET /api/v1/clients/slow": {
    delayMs: SLOW_DELAY_MS,
    body: { id: 3, name: "Bia Lima" },
  },
  "POST /api/v1/clients": {
    status: 422,
    body: {
      message: "Confira os campos.",
      errors: [{ path: ["address", "zip"], message: "CEP inválido" }],
    },
  },
};

export const FETCH_CALLS: IDemoCall[] = [
  {
    label: "Buscar",
    run: (signal) => api.get("/clients/1", { schema: clientSchema, signal }),
  },
  { label: "Apagar (204)", run: () => api.delete("/clients/1") },
  {
    label: "Criar com erro",
    run: () => api.post("/clients", { body: { name: "Ana" } }),
  },
  {
    label: "Fora do schema",
    run: () => api.get("/clients/2", { schema: clientSchema }),
  },
  {
    label: "Página de erro em HTML",
    run: () => api.get("/html", { schema: clientSchema }),
  },
  {
    label: "Lenta",
    run: (signal) => api.get("/clients/slow", { schema: clientSchema, signal }),
  },
];

// O formato em que o axios lança o erro. O item não importa o axios.
const AXIOS_ERROR = Object.assign(
  new Error("Request failed with status code 409"),
  {
    isAxiosError: true,
    config: { url: "/clients" },
    response: {
      status: 409,
      data: { message: "CPF já cadastrado", errors: { cpf: ["Em uso"] } },
    },
  },
);

export const AXIOS_CALLS: IDemoCall[] = [
  { label: "Erro do axios", run: () => Promise.reject(AXIOS_ERROR) },
];
