import { UNKNOWN_STATUS } from "./status-badge.constant";
import type { IStatusOption } from "./status-badge.interface";

// ui-registry: status-badge v0.4.0
export function findStatusOption<TStatus extends string>(
  options: Record<TStatus, IStatusOption>,
  status: string | null | undefined,
  unknownLabel: string,
): IStatusOption {
  // Object.entries, e não options[status]: "constructor" e "toString" existem em todo objeto.
  const entries = Object.entries<IStatusOption>(options);
  const entry = entries.find(([key]) => key === status);
  if (!entry) return { ...UNKNOWN_STATUS, label: unknownLabel };
  return entry[1];
}
