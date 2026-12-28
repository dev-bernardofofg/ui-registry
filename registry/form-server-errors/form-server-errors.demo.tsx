import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormTextField } from "@/components/form/form-text-field";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { fakeRequest } from "@/demos/demo-api.util";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";
import { applyServerErrors } from "@/lib/form-server-errors";

import {
  ERROR_CASES,
  FALLBACK_TEXT,
  ORDER_DEFAULTS,
  ORDER_FIELDS,
} from "./form-server-errors.demo.constant";
import type { IErrorCase } from "./form-server-errors.demo.interface";
import { orderFormSchema } from "./form-server-errors.demo.schema";

export function Demo() {
  const [markedFields, setMarkedFields] = useState<string[]>([]);
  const {
    control,
    handleSubmit,
    setError,
    getValues,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(orderFormSchema),
    defaultValues: ORDER_DEFAULTS,
  });

  const saveWith = ({ error }: IErrorCase) =>
    handleSubmit(async () => {
      try {
        await fakeRequest({ data: null, error });
      } catch (cause) {
        const names = applyServerErrors({
          error: cause,
          setError,
          getValues,
          fields: ORDER_FIELDS,
          fallback: FALLBACK_TEXT,
        });
        setMarkedFields(names);
      }
    })();

  return (
    <div className="max-w-lg">
      <DemoState title="Interativo: cada botão simula uma resposta. Nada sai do navegador.">
        <form
          noValidate
          onSubmit={(event) => event.preventDefault()}
          className="flex min-w-0 flex-col gap-4"
        >
          <FormTextField control={control} name="customer" label="Cliente" />
          <FormTextField
            control={control}
            name="email"
            label="E-mail"
            type="email"
          />
          <FormTextField
            control={control}
            name="items.0.product"
            label="Produto 1"
          />
          <FormTextField
            control={control}
            name="items.1.product"
            label="Produto 2"
          />
          {errors.root && <FieldError errors={[errors.root]} />}
          <div className="flex flex-col items-start gap-2">
            {ERROR_CASES.map((errorCase) => (
              <Button
                key={errorCase.label}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => saveWith(errorCase)}
              >
                {errorCase.label}
              </Button>
            ))}
          </div>
          <DemoOutput label="Campos marcados" value={markedFields} />
        </form>
      </DemoState>
    </div>
  );
}
