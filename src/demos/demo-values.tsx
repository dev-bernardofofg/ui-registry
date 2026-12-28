import { type FieldValues, useWatch } from "react-hook-form";

import { DemoOutput } from "./demo-output";
import type { IDemoValuesProps } from "./types/demo.interface";

// O valor que o formulário guarda agora, que nem sempre é o que o campo mostra.
export function DemoValues<
  TFieldValues extends FieldValues,
  TTransformedValues,
>({ control, label }: IDemoValuesProps<TFieldValues, TTransformedValues>) {
  const values = useWatch({ control });
  return <DemoOutput value={values} label={label} />;
}
