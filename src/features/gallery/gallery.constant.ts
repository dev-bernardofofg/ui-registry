export const COPY_FEEDBACK_MS = 2000;
export const REPOSITORY_URL = "https://github.com/dev-bernardofofg/ui-registry";

export const CATEGORY_LABELS: Record<string, string> = {
  form: "Campos de formulário",
  format: "Formatação e validação",
  example: "Formulários completos",
};

export const TARGET_LABELS: Record<string, string> = {
  "@components/": "<components>/",
  "@lib/": "<lib>/",
};

export const COPY_STATUS_MESSAGES = {
  idle: "",
  copied: "Copiado",
  failed: "Não foi possível copiar. Selecione o texto e copie à mão.",
} as const;

export const FILTER_PARAMS = {
  search: "busca",
  category: "categoria",
} as const;
// Valor do botão "Todas": o ToggleGroup do Radix usa "" para "nada marcado".
export const ALL_CATEGORIES = "todas";

// Entra na instrução do item, no passo de adaptação. Item sem nota não ganha o passo.
export const ADAPTATION_NOTES: Record<string, string[]> = {
  "form-text-field": [
    'Campo com `mask`: instale também o `format-br`. A máscara não valida nem corta dígito a mais, e o formulário guarda o texto com pontuação. Valide e limpe no schema: `.refine(isValidCpf, "CPF inválido").transform(normalizeDocument)`. Telefone: `isValidPhone` e `normalizePhone`.',
    "Se o formulário também tem campos do projeto tipados `Control<T>`, converta texto em número no mapper, não no schema: com `.transform()` no schema, o `tsc` falha neles.",
  ],
  "form-currency-field": [
    'O valor é em reais, e vazio é `null`. Campo obrigatório: `z.number().nullable().pipe(z.number("Informe o valor").positive("Informe um valor maior que zero"))`, porque `z.number()` puro não aceita o `null` inicial.',
    "Se a API usa centavos, converta com `Math.round(valor * 100)` no envio e `centavos / 100` na leitura. Sem o `Math.round`, alguns valores perdem 1 centavo.",
    "Formulário de edição: anote o valor inicial com `z.input<typeof schema>`. Sem isso, o `tsc` pode inferir `number` e recusar o `null`.",
  ],
  "form-example": [
    "Copie `form-example/` para a pasta da feature e renomeie. Mantenha `form/` e `format-br` como estão.",
    "A máscara não valida nem corta dígito a mais, e o formulário guarda o texto com pontuação: mantenha no schema o `.refine()` e o `.transform()` de cada campo com `mask`.",
    "Campo do projeto tipado `Control<T>`: converta texto em número no mapper, não no schema. Com `.transform()` no schema, o `tsc` falha.",
    "Formulário de edição: receba os valores iniciais por prop e, depois de salvar, chame `reset(valores salvos)`. O `reset()` do exemplo volta aos valores iniciais.",
  ],
};
