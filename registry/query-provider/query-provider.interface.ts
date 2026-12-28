import type { ReactNode } from "react";

import type { IQueryHandlers } from "@/lib/query-client.interface";

// ui-registry: query-provider v0.5.0
export interface IQueryProviderProps extends IQueryHandlers {
  children: ReactNode;
}
