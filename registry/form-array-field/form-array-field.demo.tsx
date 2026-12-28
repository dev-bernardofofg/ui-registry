import { useForm } from "react-hook-form";

import { FormArrayField } from "@/components/form/form-array-field";
import { FormTextField } from "@/components/form/form-text-field";
import { DemoState } from "@/demos/demo-state";

import { STATIC_DEFAULTS } from "./form-array-field.demo.constant";
import { KitsForm } from "./form-array-field.demo.kits";
import { OrderForm } from "./form-array-field.demo.order";

const EMPTY_PHONE = { number: "" };
const EMPTY_EMAIL = { address: "" };

export function Demo() {
  const { control } = useForm({ defaultValues: STATIC_DEFAULTS });

  return (
    <div className="grid items-start gap-4 sm:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-4">
        <DemoState title="Interativo: adicione, remova e envie. Nada sai do navegador.">
          <OrderForm />
        </DemoState>
        <DemoState title="Com mínimo de 1">
          <FormArrayField
            control={control}
            name="phones"
            label="Telefones"
            itemLabel="telefone"
            emptyItem={EMPTY_PHONE}
            min={1}
          >
            {({ index }) => (
              <FormTextField
                control={control}
                name={`phones.${index}.number`}
                label="Telefone"
              />
            )}
          </FormArrayField>
        </DemoState>
        <DemoState title="Desabilitado">
          <FormArrayField
            control={control}
            name="emails"
            label="E-mails"
            emptyItem={EMPTY_EMAIL}
            disabled
          >
            {({ index }) => (
              <FormTextField
                control={control}
                name={`emails.${index}.address`}
                label="E-mail"
                disabled
              />
            )}
          </FormArrayField>
        </DemoState>
      </div>
      <DemoState title="Lista dentro de lista">
        <KitsForm />
      </DemoState>
    </div>
  );
}
