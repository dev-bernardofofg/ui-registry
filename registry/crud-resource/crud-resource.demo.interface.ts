import type { z } from "zod";

import type { createDemoResource } from "./crud-resource.demo.api";
import type {
  clientFiltersSchema,
  clientSchema,
} from "./crud-resource.demo.schema";

export type Client = z.output<typeof clientSchema>;
export type ClientFilters = z.output<typeof clientFiltersSchema>;
export type ClientResource = ReturnType<typeof createDemoResource>;

export interface IClientsScreenProps {
  clients: ClientResource;
}

export interface IStatusOption {
  id: string;
  label: string;
  filters: ClientFilters;
}
