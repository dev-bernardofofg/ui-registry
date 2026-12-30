export const CENTS_PER_REAL = 100;

// ui-registry: form-currency-field v0.6.1
// Em centavos, 15 dígitos ainda cabem em number sem perder precisão.
export const MAX_CURRENCY_DIGITS = 15;
export const NON_DIGIT_PATTERN = /\D/g;
export const LEADING_ZEROS_PATTERN = /^0+/;

// 1234 | 1.234 | 1234,5 | 1.234,56 | R$ 1.234,56
export const BR_AMOUNT_PATTERN =
  /^\s*(?:R\$\s*)?(\d+|[1-9]\d{0,2}(?:\.\d{3})+)(?:,(\d{1,2}))?\s*$/;
// 1234.5 | 1,234.56: planilha ou sistema em inglês.
export const DOT_DECIMAL_AMOUNT_PATTERN =
  /^\s*(?:R\$\s*)?(\d+|[1-9]\d{0,2}(?:,\d{3})+)\.(\d{1,2})\s*$/;

// Chega o valor inteiro de uma vez. Preenchimento automático pode vir sem inputType.
export const WHOLE_AMOUNT_INPUT_TYPES: readonly string[] = [
  "",
  "insertFromPaste",
  "insertFromDrop",
  "insertReplacementText",
];
// "deleteBy..." é recorte ou arraste: só tira o que a pessoa selecionou.
export const DELETE_INPUT_PATTERN = /^delete(?!By)/;
export const DELETE_FORWARD_PATTERN = /Forward$/;
