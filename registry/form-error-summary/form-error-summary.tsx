"use client";

// ui-registry: form-error-summary v0.5.0
import { cn } from "cn";
import { useEffect, useId, useRef } from "react";
import { type FieldValues, useFormState } from "react-hook-form";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

import type { IFormErrorSummaryProps } from "./form-error-summary.interface";
import {
  isFieldName,
  toErrorLines,
  toLineText,
} from "./form-error-summary.util";

export function FormErrorSummary<
  TFieldValues extends FieldValues,
  TTransformedValues,
>({
  control,
  labels,
  onSelect,
  title = "Confira os campos abaixo",
  className,
}: IFormErrorSummaryProps<TFieldValues, TTransformedValues>) {
  // Há versão do React Hook Form que muda `errors` sem trocar o objeto, e o React Compiler
  // guardaria a lista de erros antiga.
  "use no memo";

  const titleId = useId();
  const summaryRef = useRef<HTMLDivElement>(null);
  const { errors, submitCount } = useFormState({ control });
  const seenSubmitRef = useRef(submitCount);

  // submitCount só muda quando o envio termina, já com os erros da API que o onSubmit marcou.
  useEffect(() => {
    if (seenSubmitRef.current === submitCount) return;
    seenSubmitRef.current = submitCount;
    summaryRef.current?.focus();
  }, [submitCount]);

  const lines = toErrorLines({ errors, labels });
  if (submitCount === 0 || lines.length === 0) return null;

  return (
    <Alert
      ref={summaryRef}
      // Quem anuncia é o foco: com role="alert", o leitor de tela leria a lista a cada tecla.
      role="group"
      tabIndex={-1}
      aria-labelledby={titleId}
      variant="destructive"
      className={cn(
        "outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className,
      )}
    >
      <AlertTitle id={titleId} className="line-clamp-none">
        {title}
      </AlertTitle>
      <AlertDescription>
        <ul className="flex list-disc flex-col gap-1 pl-4">
          {lines.map((line) => {
            const { name } = line;
            const text = toLineText(line);
            return (
              <li key={`${name}:${text}`} className="[overflow-wrap:anywhere]">
                {isFieldName<TFieldValues>(name) ? (
                  <button
                    type="button"
                    className="rounded-xs text-left underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    onClick={() => onSelect(name)}
                  >
                    {text}
                  </button>
                ) : (
                  text
                )}
              </li>
            );
          })}
        </ul>
      </AlertDescription>
    </Alert>
  );
}
