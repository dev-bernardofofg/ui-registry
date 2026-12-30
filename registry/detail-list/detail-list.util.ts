import type { ReactNode } from "react";

import { FALSE_TEXT, TRUE_TEXT } from "./detail-list.constant";
import type { IDetailItem } from "./detail-list.interface";

// ui-registry: detail-list v0.6.1
function isEmpty(value: unknown) {
  if (value === null || value === undefined) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  return Number.isNaN(value);
}

// null quer dizer "sem dado". Zero e false são dado.
export function toDetailContent<TValue extends ReactNode>({
  value,
  format,
}: IDetailItem<TValue>): ReactNode {
  if (value === null || value === undefined || isEmpty(value)) return null;
  let content: ReactNode = value;
  if (format) content = format(value);
  // O React não mostra true nem false.
  if (content === true) return TRUE_TEXT;
  if (content === false) return FALSE_TEXT;
  if (isEmpty(content)) return null;
  return content;
}
