// Acima disso, number perde precisão.
export const MAX_DIGITS = 15;

// ui-registry: form-number-field v0.4.0
export const NON_DIGIT_PATTERN = /\D/g;
export const DOT_PATTERN = /\./g;
// O que pode aparecer enquanto a pessoa digita: "-", "1," e ",5".
export const PARTIAL_NUMBER_PATTERN = /^(-?)(\d*)(,?)(\d*)$/;
// 1234 | 1.234 | 1234,5 | 1.234,56
export const BR_NUMBER_PATTERN =
  /^(-?)(\d+|[1-9]\d{0,2}(?:\.\d{3})+)?(?:,(\d*))?$/;
// 1234.5 | 1,234.56: planilha ou sistema em inglês. "1.234" fica com o padrão brasileiro.
export const DOT_DECIMAL_NUMBER_PATTERN =
  /^(-?)(\d+|[1-9]\d{0,2}(?:,\d{3})+)?\.(\d+)$/;
// Copiado de planilha com a unidade, mesmo em campo sem suffix="%".
export const PERCENT_SIGN = "%";

// Preenchimento automático pode vir sem inputType.
export const WHOLE_TEXT_INPUT_TYPES: readonly string[] = [
  "",
  "insertFromDrop",
  "insertReplacementText",
];

export const STEP_DIRECTIONS: Record<string, number> = {
  ArrowUp: 1,
  ArrowDown: -1,
};
