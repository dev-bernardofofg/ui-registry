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
