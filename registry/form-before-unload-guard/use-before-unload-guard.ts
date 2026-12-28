"use client";

// ui-registry: form-before-unload-guard v0.4.0
import { useEffect } from "react";
import type { Control, FieldValues } from "react-hook-form";

export function useBeforeUnloadGuard<
  TFieldValues extends FieldValues,
  TTransformedValues,
>(control: Control<TFieldValues, unknown, TTransformedValues>) {
  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (control._getDirty()) event.preventDefault();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [control]);
}
