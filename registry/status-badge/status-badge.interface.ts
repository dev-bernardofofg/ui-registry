import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";

import type { Badge } from "@/components/ui/badge";

// ui-registry: status-badge v0.6.1
export type StatusTone = "neutral" | "info" | "success" | "warning" | "danger";

export interface IStatusOption {
  label: string;
  tone: StatusTone;
}

export interface IStatusToneStyle {
  icon: LucideIcon;
  variant: ComponentProps<typeof Badge>["variant"];
}

export interface IStatusBadgeProps<TStatus extends string> {
  // O texto livre mantém o autocompletar e aceita o status que a API criou depois.
  status: TStatus | (string & {}) | null | undefined;
  className?: string;
}
