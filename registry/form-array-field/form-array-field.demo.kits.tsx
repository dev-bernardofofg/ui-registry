import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormArrayField } from "@/components/form/form-array-field";
import { FormTextField } from "@/components/form/form-text-field";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";

import { EMPTY_KIT, KIT_DEFAULTS } from "./form-array-field.demo.constant";
import { kitFormSchema } from "./form-array-field.demo.schema";

const EMPTY_PART = { code: "" };

export function KitsForm() {
  const [sent, setSent] = useState<string[] | null>(null);
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(kitFormSchema),
    defaultValues: KIT_DEFAULTS,
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(({ kits }) =>
        setSent(
          kits.map(({ name, parts }) =>
            [name, ...parts.map(({ code }) => code)].join(" "),
          ),
        ),
      )}
      className="flex min-w-0 flex-col gap-4"
    >
      <FormArrayField
        control={control}
        name="kits"
        label="Kits"
        itemLabel="kit"
        emptyItem={EMPTY_KIT}
      >
        {({ index }) => (
          <>
            <FormTextField
              control={control}
              name={`kits.${index}.name`}
              label="Nome do kit"
            />
            <FormArrayField
              control={control}
              name={`kits.${index}.parts`}
              label="Peças"
              itemLabel="peça"
              emptyItem={EMPTY_PART}
              min={1}
            >
              {({ index: partIndex }) => (
                <FormTextField
                  control={control}
                  name={`kits.${index}.parts.${partIndex}.code`}
                  label="Peça"
                />
              )}
            </FormArrayField>
          </>
        )}
      </FormArrayField>
      <Button type="submit" className="self-start">
        Enviar kits
      </Button>
      {sent && <DemoOutput label="Kits enviados" value={sent} />}
    </form>
  );
}
