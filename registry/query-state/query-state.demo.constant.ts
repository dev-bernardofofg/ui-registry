import { QueryClient } from "@tanstack/react-query";

import type { IClient, IClientPage } from "./query-state.demo.interface";

export const DEMO_DELAY_MS = 400;

export const CLIENTS: IClient[] = [
  { id: 1, name: "Ana Souza" },
  { id: 2, name: "Bia Lima" },
];
export const EMPTY_PAGE: IClientPage = { items: [], total: 0 };

// Como costuma ser no projeto: quebra se receber null.
export const readMessage = (error: unknown) => (error as Error).message;

export const createDemoClient = () =>
  new QueryClient({
    defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
  });
