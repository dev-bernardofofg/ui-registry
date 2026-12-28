"use client";

// ui-registry: form-submit-button v0.4.0
import { cn } from "cn";
import type { MouseEvent } from "react";
import { type FieldValues, useFormState } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import type { IFormSubmitButtonProps } from "./form-submit-button.interface";

export function FormSubmitButton<
  TFieldValues extends FieldValues,
  TTransformedValues,
>({
  control,
  isPending = false,
  pendingLabel = "Enviando...",
  className,
  onClick,
  children,
  ...buttonProps
}: IFormSubmitButtonProps<TFieldValues, TTransformedValues>) {
  const { isSubmitting } = useFormState({ control });
  const isBusy = isSubmitting || isPending;

  // O Enter em um campo também chega aqui: o navegador o transforma em clique neste botão.
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    // detail 2 é o segundo clique de um clique duplo. Com mutate(), há um instante entre
    // o fim do handleSubmit e o isPending em que o botão ainda não parece ocupado.
    if (isBusy || event.detail > 1) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <Button
      {...buttonProps}
      type="submit"
      // disabled tiraria o foco do botão durante o envio, e ele não voltaria.
      aria-disabled={isBusy}
      onClick={handleClick}
      className={cn(
        "aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
        className,
      )}
    >
      {isBusy && <Spinner aria-hidden />}
      {isBusy ? pendingLabel : children}
    </Button>
  );
}
