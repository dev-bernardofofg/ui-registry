import {
  CircleAlertIcon,
  CircleCheckIcon,
  CircleDotIcon,
  CircleIcon,
  CircleXIcon,
} from "lucide-react";

import type {
  IStatusOption,
  IStatusToneStyle,
  StatusTone,
} from "./status-badge.interface";

// ui-registry: status-badge v0.5.0
export const UNKNOWN_STATUS: IStatusOption = {
  label: "Status desconhecido",
  tone: "neutral",
};

// O shadcn não tem token de verde nem de amarelo: quem diferencia é o ícone, e o texto diz o status.
export const STATUS_TONES: Record<StatusTone, IStatusToneStyle> = {
  neutral: { icon: CircleIcon, variant: "outline" },
  info: { icon: CircleDotIcon, variant: "secondary" },
  success: { icon: CircleCheckIcon, variant: "default" },
  warning: { icon: CircleAlertIcon, variant: "secondary" },
  danger: { icon: CircleXIcon, variant: "destructive" },
};
