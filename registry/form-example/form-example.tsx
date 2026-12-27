"use client";

// ui-registry: form-example v0.3.0
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { FormSelectField } from "@/components/form/form-select-field";
import { FormTextField } from "@/components/form/form-text-field";
import { Button } from "@/components/ui/button";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { maskDocument, maskPhone } from "@/lib/format-br";

import {
  CONTACT_CHANNEL_OPTIONS,
  CUSTOMER_FORM_DEFAULTS,
  SUBMIT_ERROR_MESSAGE,
} from "./form-example.constant";
import type { Customer, IFormExampleProps } from "./form-example.interface";
import { toCustomerSummary } from "./form-example.mapper";
import { customerSchema } from "./form-example.schema";

export function FormExample({ onSubmit }: IFormExampleProps) {
  const [savedCustomer, setSavedCustomer] = useState<Customer | null>(null);
  const form = useForm({
    resolver: zodResolver(customerSchema),
    defaultValues: CUSTOMER_FORM_DEFAULTS,
  });
  const { control, formState, handleSubmit, reset, setError } = form;

  const { errors, isSubmitting } = formState;

  const submitCustomer = handleSubmit(async (customer) => {
    setSavedCustomer(null);
    try {
      await onSubmit(customer);
    } catch {
      setError("root", { message: SUBMIT_ERROR_MESSAGE });
      return;
    }
    setSavedCustomer(customer);
    reset();
  });

  return (
    // Os campos daqui não precisam do provider. Campo do projeto que usa useFormContext, sim.
    <FormProvider {...form}>
      <div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!isSubmitting) void submitCustomer(event);
          }}
          noValidate
        >
          <FieldGroup>
            <FormTextField
              control={control}
              name="name"
              label="Nome"
              autoComplete="name"
            />
            <FormTextField
              control={control}
              name="document"
              label="CPF ou CNPJ"
              description="O CNPJ pode ter letras."
              mask={maskDocument}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
            />
            <FormTextField
              control={control}
              name="phone"
              label="Telefone"
              description="Com DDD."
              type="tel"
              mask={maskPhone}
              autoComplete="tel-national"
            />
            <FormSelectField
              control={control}
              name="contactChannel"
              label="Canal de contato"
              placeholder="Selecione"
              options={CONTACT_CHANNEL_OPTIONS}
            />
            {errors.root && <FieldError errors={[errors.root]} />}
            {/* disabled tiraria o foco do botão durante o envio, e ele não voltaria. */}
            <Button
              type="submit"
              aria-disabled={isSubmitting}
              className="aria-disabled:opacity-50"
            >
              Salvar cliente
            </Button>
          </FieldGroup>
        </form>
        <div role="status">
          {savedCustomer && (
            <div className="mt-6 flex flex-col gap-3 rounded-md border p-4 text-sm">
              <p className="font-medium">Cliente salvo</p>
              <dl className="grid gap-2">
                {toCustomerSummary(savedCustomer).map((row) => (
                  <div key={row.label} className="flex flex-wrap gap-x-2">
                    <dt className="text-muted-foreground">{row.label}:</dt>
                    <dd className="break-words">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>
    </FormProvider>
  );
}
