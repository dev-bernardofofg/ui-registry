import { createSelectionColumn } from "@/components/data-table-selection/data-table-selection";
import { confirm } from "@/lib/confirm";
import { fakeRequest } from "@/demos/demo-api.util";

import { ORDER_COLUMNS } from "../data-table/data-table.demo.columns";
import type { IDemoOrder } from "../data-table/data-table.demo.interface";
import type { IBulkAction } from "./data-table-selection.interface";

export const SELECTABLE_COLUMNS = [
  createSelectionColumn<IDemoOrder>({
    getRowLabel: ({ code }) => `pedido ${code}`,
  }),
  ...ORDER_COLUMNS,
];

const ACTION_DELAY_MS = 500;
const wait = () => fakeRequest({ data: null, delayMs: ACTION_DELAY_MS });

export const DEMO_ACTIONS: IBulkAction[] = [
  {
    label: "Enviar recibo",
    run: async () => {
      await wait();
    },
  },
  {
    label: "Falhar",
    run: async () => {
      await fakeRequest({
        data: null,
        delayMs: ACTION_DELAY_MS,
        error: new Error("Falha de exemplo"),
      });
    },
  },
  {
    label: "Falhar só na primeira",
    run: async (ids) => {
      await wait();
      return { failedIds: ids.slice(0, 1) };
    },
  },
  {
    label: "Excluir",
    destructive: true,
    run: (ids) =>
      confirm({
        title: `Excluir ${ids.length} pedidos?`,
        description: "Esta ação não pode ser desfeita.",
        confirmText: "Excluir",
        destructive: true,
        action: wait,
      }),
  },
];

export const ANSWER_ACTIONS: IBulkAction[] = [
  { label: "Responder null", run: wait },
  {
    label: "Redirecionar",
    // O que o redirect() do Next.js faz, quando o destino é a mesma tela.
    run: async () => {
      await wait();
      throw Object.assign(new Error("NEXT_REDIRECT"), {
        digest: "NEXT_REDIRECT;push;/pedidos;307;",
      });
    },
  },
];
