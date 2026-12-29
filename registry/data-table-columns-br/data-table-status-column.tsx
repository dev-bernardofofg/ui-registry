import { createStatusBadge } from "@/components/status-badge/status-badge";
import { UNKNOWN_STATUS } from "@/components/status-badge/status-badge.constant";
import type { IStatusOption } from "@/components/status-badge/status-badge.interface";
import { findStatusOption } from "@/components/status-badge/status-badge.util";

import type {
  IBrColumn,
  IBrColumnOptions,
  TextFieldValue,
} from "./data-table-columns-br.interface";
import { createBrColumn, toPlainText } from "./data-table-columns-br.util";

// ui-registry: data-table-columns-br v0.5.0
export function statusColumn<TStatus extends string>(
  header: string,
  statuses: Record<TStatus, IStatusOption>,
  options: IBrColumnOptions = {},
): IBrColumn<TextFieldValue> {
  const StatusBadge = createStatusBadge(statuses);
  // A tela esconde o código que o front não conhece. O arquivo o leva: sem ele, a linha não teria conserto.
  const toLabel = (status: string) =>
    findStatusOption(statuses, status, `${UNKNOWN_STATUS.label}: ${status}`)
      .label;

  return createBrColumn({
    header,
    options,
    read: toPlainText,
    toCell: (status) => <StatusBadge status={status} />,
    toCsv: toLabel,
    toSortKey: toLabel,
  });
}
