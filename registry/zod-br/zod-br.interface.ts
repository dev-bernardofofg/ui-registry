export interface IZodBrOptions {
  // Troca as duas mensagens, a de vazio e a de inválido.
  message?: string;
}

// ui-registry: zod-br v0.5.0
export interface ITextSchemaInput {
  requiredMessage: string;
  invalidMessage: string;
  isValid: (value: string) => boolean;
  normalize: (value: string) => string;
}
