import { CheckIcon, CopyIcon, TriangleAlertIcon } from "lucide-react";

import type { ICopyResult } from "./copy-button.interface";

// ui-registry: copy-button v0.6.0
export const COPIED_VISIBLE_MS = 2000;
export const COPIED_MESSAGE = "Copiado";
export const ERROR_MESSAGE = "Não foi possível copiar";
export const IDLE_RESULT: ICopyResult = { status: "idle", value: "" };
export const PRESS_KEYS = ["Enter", " "];

export const STATUS_ICONS = {
  idle: CopyIcon,
  copied: CheckIcon,
  failed: TriangleAlertIcon,
};
