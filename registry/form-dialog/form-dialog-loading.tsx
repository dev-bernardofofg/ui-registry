"use client";

// ui-registry: form-dialog v0.4.0
import { useEffect } from "react";

import { Spinner } from "@/components/ui/spinner";

import { LOADING_TEXT } from "./form-dialog.constant";
import type { IFormDialogLoadingProps } from "./form-dialog.interface";
import { isTypingKey } from "./form-dialog.util";

export function FormDialogLoading({ onType }: IFormDialogLoadingProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isTypingKey(event)) onType();
    };
    document.addEventListener("keydown", handleKeyDown, true);
    return () => document.removeEventListener("keydown", handleKeyDown, true);
  }, [onType]);

  return (
    <p
      role="status"
      className="flex min-h-40 items-center justify-center gap-2 text-sm text-muted-foreground"
    >
      <Spinner aria-hidden />
      {LOADING_TEXT}
    </p>
  );
}
