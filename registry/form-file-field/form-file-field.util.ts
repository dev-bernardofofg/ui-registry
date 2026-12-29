import { BYTES_PER_UNIT, FILE_SIZE_UNITS } from "./form-file-field.constant";
import type {
  IAddFilesInput,
  IFieldMessage,
  IFileMessagesInput,
} from "./form-file-field.interface";

// ui-registry: form-file-field v0.6.0
// File não tem id. Serve de key e para não juntar o mesmo arquivo duas vezes.
export const toFileKey = ({ name, size, lastModified, type }: File) =>
  [name, size, lastModified, type].join("|");

export function addFiles({ current, added, isMultiple }: IAddFilesInput) {
  if (!isMultiple) return added.slice(0, 1);
  const files = new Map<string, File>();
  for (const file of [...current, ...added]) {
    const key = toFileKey(file);
    if (!files.has(key)) files.set(key, file);
  }
  return [...files.values()];
}

export function formatFileSize(bytes: number) {
  let size = bytes;
  let unit = 0;
  while (size >= BYTES_PER_UNIT && unit < FILE_SIZE_UNITS.length - 1) {
    size /= BYTES_PER_UNIT;
    unit += 1;
  }
  const amount = new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 1,
  }).format(size);
  return `${amount} ${FILE_SIZE_UNITS[unit]}`;
}

function toMessage(error: unknown) {
  if (typeof error !== "object" || error === null) return "";
  if (!("message" in error) || typeof error.message !== "string") return "";
  return error.message;
}

// z.array(z.file().max(...)) põe o erro na posição do arquivo, e não no campo.
export function toFileMessages({
  error,
  checkedFiles,
  files,
}: IFileMessagesInput): IFieldMessage[] {
  if (!Array.isArray(error)) {
    const message = toMessage(error);
    if (!message) return [];
    return [{ message }];
  }
  const messages: IFieldMessage[] = [];
  checkedFiles.forEach((file, position) => {
    if (!files.includes(file)) return;
    const message = toMessage(error[position]);
    if (message) messages.push({ message: `${file.name}: ${message}` });
  });
  return messages;
}
