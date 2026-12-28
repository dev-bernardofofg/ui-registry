const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

// ui-registry: form-array-field v0.3.0
function readMessage(error: unknown) {
  if (!isRecord(error) || typeof error.message !== "string") return "";
  return error.message;
}

// O React Hook Form guarda o erro da lista em `root` quando ela tem linhas, e no próprio erro quando não tem.
export function readListMessage(error: unknown) {
  if (!isRecord(error)) return "";
  return readMessage(error.root) || readMessage(error);
}

function focusField(field: unknown) {
  if (!isRecord(field) || !isRecord(field._f)) return false;
  const { ref } = field._f;
  if (!isRecord(ref) || typeof ref.focus !== "function") return false;
  if (ref.disabled) return false;
  ref.focus();
  return true;
}

// Percorre os campos registrados linha por linha, que é a ordem da tela.
export function focusFirstInvalid(fields: unknown, errors: unknown): boolean {
  if (!isRecord(fields) || !isRecord(errors)) return false;
  for (const [key, field] of Object.entries(fields)) {
    if (key === "_f" || !errors[key]) continue;
    if (focusField(field) || focusFirstInvalid(field, errors[key])) return true;
  }
  return false;
}
