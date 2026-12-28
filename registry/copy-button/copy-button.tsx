"use client";

// ui-registry: copy-button v0.5.0
import {
  type KeyboardEvent,
  type MouseEvent,
  useEffect,
  useState,
} from "react";

import { Button } from "@/components/ui/button";

import {
  COPIED_MESSAGE,
  COPIED_VISIBLE_MS,
  ERROR_MESSAGE,
  IDLE_RESULT,
  PRESS_KEYS,
  STATUS_ICONS,
} from "./copy-button.constant";
import type { ICopyButtonProps } from "./copy-button.interface";

export function CopyButton({
  value,
  label,
  copiedMessage = COPIED_MESSAGE,
  errorMessage = ERROR_MESSAGE,
  variant = "outline",
  size = "sm",
  ...buttonProps
}: ICopyButtonProps) {
  const [result, setResult] = useState(IDLE_RESULT);
  const status = result.value === value ? result.status : "idle";
  const isIconOnly = Boolean(size?.startsWith("icon"));
  const Icon = STATUS_ICONS[status];

  // O erro fica na tela até a próxima tentativa.
  useEffect(() => {
    if (result.status !== "copied") return;
    const timer = window.setTimeout(
      () => setResult(IDLE_RESULT),
      COPIED_VISIBLE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [result]);

  const handleClick = async (event: MouseEvent) => {
    // Em linha ou cartão clicável, copiar não pode abrir a linha nem seguir o link.
    event.preventDefault();
    event.stopPropagation();
    // Esvazia o aviso: sem mudança de texto, o leitor de tela não anuncia a segunda cópia.
    setResult(IDLE_RESULT);
    try {
      // Fora de HTTPS, navigator.clipboard não existe, e o acesso cai no catch.
      await navigator.clipboard.writeText(value);
      setResult({ status: "copied", value });
    } catch {
      setResult({ status: "failed", value });
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (PRESS_KEYS.includes(event.key)) event.stopPropagation();
  };

  return (
    <span className="inline-flex max-w-full flex-wrap items-center">
      <Button
        {...buttonProps}
        type="button"
        variant={variant}
        size={size}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
      >
        <Icon aria-hidden />
        <span className={isIconOnly ? "sr-only" : undefined}>{label}</span>
      </Button>
      {/* Sempre na tela, mesmo vazio: região criada junto com o texto não é anunciada. */}
      <span role="status" className="text-xs text-destructive">
        {status === "copied" && (
          <span className="sr-only">{copiedMessage}</span>
        )}
        {status === "failed" && <span className="ml-2">{errorMessage}</span>}
      </span>
    </span>
  );
}
