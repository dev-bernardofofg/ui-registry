import { QueryClient } from "@tanstack/react-query";

export const DEMO_DELAY_MS = 250;
export const PAGE_SIZE = 8;

export const createDemoClient = () =>
  new QueryClient({
    defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
  });
