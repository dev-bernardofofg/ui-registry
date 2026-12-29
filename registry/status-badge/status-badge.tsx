import { Badge } from "@/components/ui/badge";

import { STATUS_TONES, UNKNOWN_STATUS } from "./status-badge.constant";
import type {
  IStatusBadgeProps,
  IStatusOption,
} from "./status-badge.interface";
import { findStatusOption } from "./status-badge.util";

// ui-registry: status-badge v0.6.0
export function createStatusBadge<TStatus extends string>(
  options: Record<TStatus, IStatusOption>,
  unknownLabel = UNKNOWN_STATUS.label,
) {
  return function StatusBadge({
    status,
    className,
  }: IStatusBadgeProps<TStatus>) {
    const { label, tone } = findStatusOption(options, status, unknownLabel);
    const { icon: Icon, variant } = STATUS_TONES[tone];

    return (
      <Badge variant={variant} className={className}>
        <Icon aria-hidden />
        {label}
      </Badge>
    );
  };
}
