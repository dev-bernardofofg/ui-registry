import type { FieldPath, FieldValues } from "react-hook-form";

// ui-registry: form-error-summary v0.5.0
// `items.${number}.name` vira "items.*.name".
type ToPattern<TPath extends string> =
  TPath extends `${infer THead}.${number}.${infer TTail}`
    ? `${THead}.*.${ToPattern<TTail>}`
    : TPath extends `${infer THead}.${number}`
      ? `${THead}.*`
      : TPath;

export type FieldPattern<TFieldValues extends FieldValues> = ToPattern<
  FieldPath<TFieldValues>
>;
