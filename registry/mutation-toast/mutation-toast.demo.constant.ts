import { QueryClient } from "@tanstack/react-query";
import { MutationCache } from "@tanstack/react-query";

import { createMutationToast } from "@/lib/mutation-toast";

export const DEMO_DELAY_MS = 300;
export const CLIENTS_KEY = ["mutation-toast", "clients"];

export const createDemoClient = () =>
  new QueryClient({ mutationCache: new MutationCache(createMutationToast()) });
