import type { z } from "zod";

import type { createDemoResource } from "./crud-resource.demo.api";
import type {
  clientFiltersSchema,
  clientSchema,
} from "./crud-resource.demo.schema";

export type Client = z.output<typeof clientSchema>;
export type ClientFilters = z.output<typeof clientFiltersSchema>;
export type DemoResource = ReturnType<typeof createDemoResource>;

export interface IClientsScreenProps {
  resource: DemoResource;
}

export interface IStatusOption {
  id: string;
  label: string;
  filters: ClientFilters;
}
