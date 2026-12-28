import { useEffect } from "react";

import { useBeforeUnloadGuard } from "@/hooks/use-before-unload-guard";

import type { IEventGuardProps } from "./form-wizard.demo.interface";

export function EventGuard({ control, onMount }: IEventGuardProps) {
  useBeforeUnloadGuard(control);
  useEffect(() => onMount(), [onMount]);
  return null;
}
