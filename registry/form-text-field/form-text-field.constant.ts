export const DELETE_FORWARD_PATTERN = /Forward$/;

// ui-registry: form-text-field v0.5.0
// "deleteBy..." é recorte ou arraste: só tira o que a pessoa selecionou.
export const DELETE_INPUT_PATTERN = /^delete(?!By)/;

// Tudo que não é letra, número ou "+" conta como pontuação da máscara.
export const MASK_PUNCTUATION_PATTERN = /[^\p{L}\p{N}+]/gu;
